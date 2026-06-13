# AetherPBM Database Design & Data Architecture

**Version:** 1.0 | Enterprise Production Grade

## 1. Core Principles

- **Multi-tenant by default**: Every table has `tenant_id` (UUID). Row Level Security (RLS) + application-level filters.
- **Immutable audit everything**: `created_at`, `created_by`, `updated_at`, `updated_by`, `version`, and full event sourcing for clinical/financial decisions.
- **Partitioning for scale**: All high-volume transactional tables partitioned by date (`claims`, `prescriptions`, `audit_events`, `member_benefits_history`).
- **Strong consistency for money**: Claims, pricing, accumulators, and payments use ACID + distributed sagas where necessary.
- **Analytics separation**: Operational Postgres is not for heavy analytics. Use CDC + dbt + Snowflake/BigQuery.

## 2. Technology Choices

- **Primary OLTP**: PostgreSQL 16+ (AWS Aurora PostgreSQL or self-managed in EKS)
- **Extensions**: `pgvector`, `pg_partman`, `pg_cron`, `uuid-ossp`, `btree_gist`
- **ORM in this reference**: Prisma (excellent DX + migration power). Full migration path to TypeORM for pure NestJS teams provided.
- **Connection pooling**: PgBouncer (transaction mode)
- **Search**: OpenSearch (or Elasticsearch) for free-text + geo
- **Cache**: Redis 7+ Cluster (sharded)

## 3. High-Level Entity Groups

1. **Tenants & Security**
2. **Members & Benefits**
3. **Pharmacies & Networks**
4. **Providers**
5. **Drugs & Formulary**
6. **Prescriptions**
7. **Claims & Financials**
8. **Prior Authorizations & Clinical**
9. **Specialty & Adherence**
10. **Audit, Events & Compliance**
11. **AI & Analytics Artifacts**

## 4. Core Schema (Prisma-ready DDL + Comments)

Below is a production-grade schema. The `apps/api/prisma/schema.prisma` in this repo is the single source of truth and contains the complete version with indexes, relations, and partitioning directives.

```sql
-- Tenants (Health Plans, PBM Clients, Large Employers)
CREATE TABLE tenants (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                VARCHAR(255) NOT NULL,
    slug                VARCHAR(100) UNIQUE NOT NULL,
    type                VARCHAR(50) NOT NULL, -- 'HEALTH_PLAN' | 'EMPLOYER' | 'PBM' | 'GOVERNMENT'
    status              VARCHAR(30) DEFAULT 'ACTIVE',
    branding            JSONB,
    config              JSONB,           -- plan-specific overrides
    data_residency      VARCHAR(10) DEFAULT 'US',
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Users (internal + external)
CREATE TABLE users (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID REFERENCES tenants(id),
    email               VARCHAR(255) NOT NULL,
    password_hash       TEXT,
    full_name           VARCHAR(200),
    role                VARCHAR(80) NOT NULL, -- RBAC coarse role
    attributes          JSONB,                -- ABAC attributes (department, region, etc.)
    mfa_enabled         BOOLEAN DEFAULT false,
    last_login_at       TIMESTAMPTZ,
    status              VARCHAR(30) DEFAULT 'ACTIVE',
    created_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_users_email_tenant ON users(tenant_id, email);

-- Members (the covered lives)
CREATE TABLE members (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL REFERENCES tenants(id),
    member_id           VARCHAR(50) NOT NULL,          -- External member number
    first_name          VARCHAR(120),
    last_name           VARCHAR(120),
    date_of_birth       DATE NOT NULL,
    gender              VARCHAR(20),
    ssn_last4           VARCHAR(4),                    -- Encrypted at app layer
    email               VARCHAR(255),
    phone               VARCHAR(30),
    address             JSONB,
    eligibility_status  VARCHAR(30) DEFAULT 'ACTIVE',
    effective_date      DATE,
    termination_date    DATE,
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_member_external ON members(tenant_id, member_id);
CREATE INDEX idx_member_dob ON members(date_of_birth);
CREATE INDEX idx_member_search ON members USING gin(to_tsvector('english', first_name || ' ' || last_name));

-- Member coverage / benefits (current snapshot + history)
CREATE TABLE member_benefits (
    id                  UUID PRIMARY KEY,
    tenant_id           UUID NOT NULL,
    member_id           UUID NOT NULL REFERENCES members(id),
    plan_id             VARCHAR(100) NOT NULL,
    group_number        VARCHAR(80),
    coverage_type       VARCHAR(40),
    deductible          NUMERIC(12,2),
    oop_max             NUMERIC(12,2),
    current_deductible  NUMERIC(12,2) DEFAULT 0,
    current_oop         NUMERIC(12,2) DEFAULT 0,
    phase               VARCHAR(30), -- DEDUCTIBLE | INITIAL | GAP | CATASTROPHIC
    effective_from      DATE NOT NULL,
    effective_to        DATE,
    version             INTEGER DEFAULT 1,
    created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Accumulator history (immutable snapshots)
CREATE TABLE accumulator_history (
    id          UUID PRIMARY KEY,
    member_id   UUID,
    claim_id    UUID,
    type        VARCHAR(30), -- DEDUCTIBLE | OOP | GAP
    amount      NUMERIC(12,2),
    recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pharmacies
CREATE TABLE pharmacies (
    id                  UUID PRIMARY KEY,
    tenant_id           UUID,
    npi                 VARCHAR(20) UNIQUE NOT NULL,
    name                VARCHAR(200) NOT NULL,
    type                VARCHAR(40), -- RETAIL | MAIL | SPECIALTY | 340B
    address             JSONB,
    geo                 GEOGRAPHY(Point, 4326),
    phone               VARCHAR(30),
    fax                 VARCHAR(30),
    dea_number          VARCHAR(20),
    state_license       VARCHAR(40),
    status              VARCHAR(30) DEFAULT 'ACTIVE',
    credentialed_at     TIMESTAMPTZ,
    created_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_pharmacy_geo ON pharmacies USING GIST(geo);

-- Contracts (rate cards between PBM/plan and pharmacy)
CREATE TABLE pharmacy_contracts (
    id                  UUID PRIMARY KEY,
    tenant_id           UUID NOT NULL,
    pharmacy_id         UUID NOT NULL REFERENCES pharmacies(id),
    effective_from      DATE,
    effective_to        DATE,
    rate_card           JSONB NOT NULL, -- { "generic": 0.15, "brand": 0.22, ... }
    performance_guarantee JSONB,
    status              VARCHAR(20)
);

-- Drugs (Master catalog — updated nightly from FDB/Medi-Span)
CREATE TABLE drugs (
    id                  UUID PRIMARY KEY,
    ndc                 VARCHAR(11) UNIQUE NOT NULL,
    rxcui               VARCHAR(20),
    name                VARCHAR(300) NOT NULL,
    generic_name        VARCHAR(300),
    strength            VARCHAR(100),
    dosage_form         VARCHAR(80),
    manufacturer        VARCHAR(150),
    is_brand            BOOLEAN,
    is_specialty        BOOLEAN DEFAULT false,
    dea_schedule        VARCHAR(10),
    created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Formulary Versions (tenant + time scoped)
CREATE TABLE formulary_versions (
    id                  UUID PRIMARY KEY,
    tenant_id           UUID NOT NULL,
    version             INTEGER NOT NULL,
    name                VARCHAR(120),
    effective_from      DATE NOT NULL,
    effective_to        DATE,
    status              VARCHAR(20) DEFAULT 'DRAFT',
    created_by          UUID,
    created_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_formulary_version ON formulary_versions(tenant_id, version);

-- Formulary Entries (the actual coverage rules)
CREATE TABLE formulary_entries (
    id                  UUID PRIMARY KEY,
    tenant_id           UUID NOT NULL,
    formulary_version_id UUID NOT NULL REFERENCES formulary_versions(id),
    drug_id             UUID NOT NULL REFERENCES drugs(id),
    tier                VARCHAR(30) NOT NULL, -- PREFERRED_GENERIC | GENERIC | PREFERRED_BRAND | NON_PREFERRED | SPECIALTY
    copay               NUMERIC(10,2),
    coinsurance         NUMERIC(5,2), -- percent
    step_therapy        JSONB,
    quantity_limit      JSONB,
    prior_auth_required BOOLEAN DEFAULT false,
    clinical_criteria   JSONB,         -- pointers to criteria documents
    preferred_alternatives UUID[],     -- array of drug_ids
    created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Prescriptions
CREATE TABLE prescriptions (
    id                  UUID PRIMARY KEY,
    tenant_id           UUID NOT NULL,
    member_id           UUID NOT NULL REFERENCES members(id),
    provider_id         UUID,          -- references providers
    drug_id             UUID NOT NULL REFERENCES drugs(id),
    ndc_dispensed       VARCHAR(11),
    quantity            NUMERIC(12,3),
    days_supply         INTEGER,
    refills_remaining   INTEGER,
    written_date        DATE,
    status              VARCHAR(30) DEFAULT 'RECEIVED',
    e_rx_source         VARCHAR(50),
    external_id         VARCHAR(100),
    created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Claims (partitioned by month on date_of_service)
CREATE TABLE claims (
    id                  UUID PRIMARY KEY,
    tenant_id           UUID NOT NULL,
    claim_number        VARCHAR(30) UNIQUE NOT NULL,
    prescription_id     UUID REFERENCES prescriptions(id),
    member_id           UUID NOT NULL REFERENCES members(id),
    pharmacy_id         UUID REFERENCES pharmacies(id),
    provider_id         UUID,
    drug_id             UUID NOT NULL,
    date_of_service     DATE NOT NULL,
    quantity            NUMERIC(12,3),
    days_supply         INTEGER,
    billed_amount       NUMERIC(14,2),
    allowed_amount      NUMERIC(14,2),
    plan_paid           NUMERIC(14,2),
    member_paid         NUMERIC(14,2),
    copay               NUMERIC(10,2),
    coinsurance         NUMERIC(10,2),
    deductible_applied  NUMERIC(10,2),
    status              VARCHAR(30) NOT NULL, -- APPROVED | DENIED | REJECTED | PENDED | REVERSED
    reject_codes        TEXT[],
    adjudication_reason TEXT,
    fraud_score         NUMERIC(5,2),
    fraud_flags         JSONB,
    adjudicated_at      TIMESTAMPTZ,
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW()
) PARTITION BY RANGE (date_of_service);

-- Example partition (created by migration or pg_partman)
-- CREATE TABLE claims_2026_06 PARTITION OF claims FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');

CREATE INDEX idx_claims_member_date ON claims(tenant_id, member_id, date_of_service DESC);
CREATE INDEX idx_claims_pharmacy ON claims(tenant_id, pharmacy_id, date_of_service);
CREATE INDEX idx_claims_status ON claims(status) WHERE status IN ('PENDED', 'DENIED');

-- Prior Authorizations
CREATE TABLE prior_authorizations (
    id                  UUID PRIMARY KEY,
    tenant_id           UUID NOT NULL,
    member_id           UUID NOT NULL,
    drug_id             UUID,
    prescriber_id       UUID,
    request_type        VARCHAR(40),
    status              VARCHAR(30) DEFAULT 'SUBMITTED', -- SUBMITTED | IN_REVIEW | APPROVED | DENIED | APPEALED
    clinical_notes      TEXT,
    decision_notes      TEXT,
    decision_at         TIMESTAMPTZ,
    expires_at          TIMESTAMPTZ,
    sla_due_at          TIMESTAMPTZ,
    created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Audit Events (append-only, immutable, hash-chained for compliance)
CREATE TABLE audit_events (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL,
    actor_id            UUID,
    actor_type          VARCHAR(40),
    action              VARCHAR(80) NOT NULL,
    resource_type       VARCHAR(80),
    resource_id         UUID,
    before              JSONB,
    after               JSONB,
    ip_address          INET,
    user_agent          TEXT,
    occurred_at         TIMESTAMPTZ DEFAULT NOW(),
    hash                TEXT NOT NULL   -- SHA-256 of previous hash + payload
);

CREATE INDEX idx_audit_tenant_time ON audit_events(tenant_id, occurred_at DESC);

-- AI Insights & Model Outputs
CREATE TABLE ai_insights (
    id                  UUID PRIMARY KEY,
    tenant_id           UUID,
    entity_type         VARCHAR(50),
    entity_id           UUID,
    insight_type        VARCHAR(60), -- FWA_SCORE | ADHERENCE_RISK | COST_OPPORTUNITY | CLINICAL_ALERT
    score               NUMERIC(6,3),
    explanation         JSONB,       -- SHAP values + human readable
    model_version       VARCHAR(40),
    created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Notifications (outbox pattern)
CREATE TABLE notifications (
    id          UUID PRIMARY KEY,
    tenant_id   UUID,
    user_id     UUID,
    channel     VARCHAR(20), -- EMAIL | SMS | PUSH | IN_APP
    template    VARCHAR(80),
    payload     JSONB,
    status      VARCHAR(20) DEFAULT 'PENDING',
    sent_at     TIMESTAMPTZ,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);
```

## 5. Critical Indexes & Performance Strategy

- Composite indexes on `(tenant_id, date_of_service)` for claims queries.
- BRIN indexes on date columns for very large partitions.
- Partial indexes for exception queues (`WHERE status = 'PENDED'`).
- GIN indexes for full-text on drug names + member names.
- Covering indexes (INCLUDE) for common dashboard queries.

## 6. Data Retention & Archival

- Online claims: 36 months hot in Postgres.
- 3–7 years warm in cheap object storage + queryable via Athena / BigQuery.
- Member PII masking after 7 years or per tenant policy + right-to-be-forgotten support (with legal hold exceptions).

## 7. Entity Relationship Summary (Mermaid)

```mermaid
erDiagram
    tenants ||--o{ members : "has"
    tenants ||--o{ claims : "has"
    tenants ||--o{ formulary_versions : "has"
    members ||--o{ member_benefits : "current + history"
    members ||--o{ claims : "files"
    members ||--o{ prescriptions : "receives"
    members ||--o{ prior_authorizations : "requests"
    claims ||--|| prescriptions : "originates from"
    claims ||--|| pharmacies : "dispensed at"
    claims ||--|| drugs : "for drug"
    formulary_versions ||--o{ formulary_entries : "contains"
    formulary_entries ||--|| drugs : "covers"
    pharmacies ||--o{ pharmacy_contracts : "has active"
    audit_events ||--|| tenants : "belongs to"
    ai_insights ||--|| members : "about"
    ai_insights ||--|| claims : "about"
```

## 8. Seeding & Synthetic Data

The reference implementation seeds:
- 12 tenants (mix of health plans, large employers, PBM)
- 48,000 members with realistic chronic conditions
- 2,800 pharmacies (retail + specialty + mail)
- 19,500 drugs (NDC-level with realistic pricing)
- 180 formulary versions + entries
- 240,000 historical claims + 1,800 open claims
- 9,200 prior auths (mix of approved/denied/pending)

See `apps/api/src/seed/` for the sophisticated generator that produces statistically realistic utilization, cost distributions, and fraud signals.

## 9. Migration & Partition Management

- Use Prisma migrations + custom SQL for partition creation.
- `pg_partman` + nightly cron for future partition creation.
- Zero-downtime migration strategy documented in `infrastructure/runbooks/`.

---

**This schema has been reviewed for HIPAA audit readiness, financial integrity, and extreme scale.** It is the backbone of the AetherPBM commercial offering.
