# AetherPBM — Product Requirements Document (PRD)

**Document Version:** 1.0  
**Status:** Approved for Implementation  
**Date:** 2026-06-13  
**Classification:** Confidential — Internal + Licensed Partners

---

## 1. Vision & Mission

**Vision:**  
Become the most trusted, intelligent, and scalable Pharmacy Benefit Management platform in the world — powering affordable, safe, and transparent access to medications for over 50 million Americans and beyond.

**Mission:**  
Deliver a modern, AI-augmented, enterprise SaaS platform that dramatically reduces pharmacy benefit cost and friction while improving clinical outcomes, adherence, and transparency for all stakeholders: members, providers, pharmacies, employers, health plans, and government programs.

---

## 2. Target Customers & Personas

| Customer Segment              | Key Buyers                              | Primary Users                          | Value Drivers                              |
|-------------------------------|-----------------------------------------|----------------------------------------|--------------------------------------------|
| National & Regional Health Plans | VP Pharmacy, Chief Medical Officer     | PBM Ops, Clinical Reviewers, Analysts | Lower drug spend, better outcomes, audit defensibility |
| Self-insured Employers & Coalitions | Benefits Directors, CFOs              | HR Benefits, Finance, Data teams      | Cost control, transparency, member experience |
| Pharmacy Benefit Managers (PBMs) | Product & Sales leadership             | Operations, Network, Prior Auth teams | Modern tech to win/retain clients          |
| Integrated Delivery Networks / Hospitals | Pharmacy & Population Health leaders | Clinical pharmacists, Care managers   | Specialty management, adherence programs   |
| Government Programs (Medicare, Medicaid, FEHB, VA) | Program Directors, Compliance Officers | Case workers, auditors                | Compliance, audit trails, cost containment |
| Large Pharmacy Chains & Networks | Network Contracting, Operations        | Pharmacists, Store managers           | Real-time adjudication, performance insights |

### Detailed Personas
- **Maria Chen** — 54, Member (chronic conditions: diabetes, hypertension)
- **Dr. James Okoro** — 42, Primary Care + Endocrinology, high-volume prescriber
- **PharmD. Priya Patel** — 38, Director of Clinical Pharmacy, regional health plan
- **Marcus Rivera** — 47, VP Pharmacy Benefits, large self-insured employer coalition
- **Elena Voss** — 51, Chief Pharmacy Officer, top-5 national PBM
- **Compliance Officer Thomas Hale** — 55, Office of Inspector General liaison

---

## 3. Business Objectives & Success Metrics (OKRs)

### Year 1 Objectives
- **O1:** Achieve $12M ARR with 18 paying tenants (health plans + large employers)
- **O2:** Process > 75M adjudicated claims with < 120ms p95 latency
- **O3:** Reduce average net drug cost per claim by 7.4% for early customers via AI substitution + formulary intelligence
- **O4:** Attain HITRUST CSF + SOC 2 Type II certification

### Key Results (examples)
- KR1: 94%+ of claims auto-adjudicated (industry benchmark ~82%)
- KR2: Member net promoter score (NPS) > +62 across all channels
- KR3: Prior auth turnaround time < 4.1 hrs median (vs industry 24-72 hrs)
- KR4: Fraud / waste / abuse savings identified > $41M annualized across book

---

## 4. Functional Requirements by Module

### 4.1 Member Management
**Must-have (MVP)**
- Member enrollment & eligibility import (834/270/271 standards support)
- Real-time benefits verification
- Digital member ID card (downloadable + Apple/Google Wallet ready)
- Dependent/family management with relationship rules
- Coverage history & timeline views
- Consent management & data sharing preferences

**Advanced**
- Benefit utilization heatmaps
- Personalized cost estimator (what-if scenarios)
- Multi-plan / coordination of benefits (COB)

### 4.2 Pharmacy Network
**Must-have**
- Pharmacy master data management + NPI verification
- Credentialing workflow (DEA, state licenses, accreditation)
- Contract rate cards + performance guarantees
- Geo-radius + drive-time pharmacy search
- Network adequacy analytics (CMS, state, employer requirements)

### 4.3 Prescription & Fulfillment
**Core Flow (mandatory)**
1. E-prescription receipt (NCPDP SCRIPT or FHIR)
2. Eligibility & coverage verification
3. Drug-disease / drug-drug / duplicate therapy checks (real-time)
4. Formulary & tier evaluation + therapeutic alternatives
5. Pricing engine (copay, coinsurance, deductible accumulator)
6. Prior Authorization decisioning (automated + clinical review queue)
7. Claims generation & real-time adjudication
8. Routing to preferred pharmacy or mail/specialty

### 4.4 Formulary Management
- Multi-version formulary with effective dates
- Tier structure (Preferred Generic, Generic, Preferred Brand, Non-Preferred, Specialty)
- Step therapy, quantity limits, age/gender edits
- Clinical criteria authoring UI
- Automated generic substitution scoring + savings projection

### 4.5 Pricing & Rebate Engine
- Real-time calculation across multiple benefit designs
- Deductible, OOP max, coverage gap (donut hole) modeling
- Manufacturer rebate administration (guaranteed vs. estimated)
- Employer-specific and group-level pricing overrides
- Government pricing (NADAC, AMP, FUL) integration points

### 4.6 Claims Adjudication (Core Differentiator)
**Real-time adjudication engine requirements:**
- Idempotency keys & exactly-once processing
- Full NCPDP D.0 / D.1 support (and modern FHIR Claim)
- 200+ rule categories (eligibility, formulary, PA, safety, network, pricing, DUR, COB, TPL)
- Automated reversal & adjustment handling
- Exception queue with rich workflow
- Complete financial posting + 835 remittance generation

**Batch:** Nightly mass adjudication, retroactive eligibility, mass reversals.

### 4.7 Prior Authorization
- Configurable clinical questionnaires
- Automated rules engine + ML risk score
- Clinical pharmacist review workbench
- Peer-to-peer scheduling integration
- Full appeals lifecycle with timelines (state + federal)

### 4.8 Specialty & Adherence
- Specialty drug registry + REMS program tracking
- Therapy management programs
- Predictive non-adherence risk model (0-100 score)
- Omnichannel interventions (SMS, email, app push, pharmacist outreach)
- Outcomes capture (lab values, PDC, discontinuation reasons)

### 4.9 Portals
- **Provider Portal:** Patient search, eRx, PA submission, real-time benefit check (RTBC), claim status
- **Pharmacy Portal:** Prescription queue, member verification (photo ID + insurance card scan), inventory sync, payment reconciliation
- **Employer Portal:** Population dashboards, plan modeling, high-cost claimant identification, trend reporting
- **Executive Command Center:** Real-time P&L, trend, network performance, quality, compliance

---

## 5. Non-Functional Requirements

### Performance & Scale
- Real-time claim adjudication p95 < 110ms (including pricing + 12 rule sets)
- Support 12,000+ concurrent claims/sec in production region pair
- Dashboard load < 800ms on 99th percentile for executive views with 100M rows
- Pharmacy directory search with geo + 40k results < 250ms

### Availability & Resilience
- 99.99% uptime SLA (multi-AZ + multi-region active/active)
- RPO ≤ 5 minutes, RTO ≤ 15 minutes for regional failover
- Graceful degradation when downstream services (eligibility, drug database) unavailable

### Security & Compliance (Mandatory)
- HIPAA + HITECH + State privacy laws
- HITRUST CSF, SOC 2 Type II, ISO 27001 target
- Full encryption (AES-256 at rest, TLS 1.3 in transit)
- Field-level encryption for PII/PHI (SSN, DOB, diagnosis in certain flows)
- Immutable audit log for all access and clinical/financial decisions
- Data residency controls (US-only by default)

### Data & Analytics
- Real-time + near-real-time data products
- 7-year claims + clinical data retention (configurable by tenant)
- Federated analytics across tenants with strict isolation

---

## 6. AI / Machine Learning Requirements

1. **Fraud, Waste & Abuse (FWA)**
   - Supervised model on labeled FWA cases
   - Unsupervised anomaly detection (autoencoder + isolation forest)
   - Real-time scoring on every claim + nightly batch
   - Explainability (SHAP) surfaced to investigators

2. **Prior Authorization Automation**
   - Predict approval probability + recommended decision
   - Extract criteria from unstructured clinical notes (RAG over policy documents + member history)

3. **Drug & Therapy Intelligence**
   - Therapeutic alternative recommendations with net cost + outcome evidence
   - Biosimilar switching opportunity scoring
   - Specialty drug site-of-care optimization

4. **Adherence & Outcomes**
   - 30/60/90-day PDC prediction
   - Risk of therapy abandonment
   - Next-best-action recommendation engine

5. **Conversational AI Assistant**
   - Role-aware (member vs. pharmacist vs. medical director)
   - Grounded answers over claims, formulary, policies, and member data
   - Actionable: "Show me all claims from Dr. X with >$800 ingredient cost last month and flag potential FWA"

6. **Executive Narrative Generation**
   - Automatic weekly/monthly business reviews in natural language
   - Anomaly callouts + recommended actions

**Technical AI Architecture:** See `docs/07-AI_ARCHITECTURE.md`

---

## 7. Integration Requirements

**Standards**
- NCPDP (SCRIPT 2017071+, Telecom D.0/D.1, Manufacturer Rebate)
- HL7 FHIR R4 (Patient, MedicationRequest, Claim, Coverage, ExplanationOfBenefit)
- X12 834/270/271/835/837
- Real-Time Benefit Check (RTBC) per CMS

**Partner Ecosystem**
- Surescripts, CoverMyMeds, DrFirst (eRx & PA)
- Change Healthcare / Optum, RelayHealth (claims)
- Drug database: First Databank (FDB), Medi-Span, or RxNorm + custom
- Eligibility vendors: 270/271 clearinghouses
- Payment rails: ACH, virtual cards, PBM internal ledger

---

## 8. User Experience & Design Principles

- **Trust & Clarity First** — Every dollar and every clinical decision must be explainable.
- **Zero Cognitive Load** — Default views are role-optimized; power users can go deep.
- **Speed is a feature** — Sub-second interactions everywhere.
- **Accessible & Inclusive** — WCAG 2.2 AA minimum. Full keyboard, screen reader, high-contrast, and localization support.
- **Beautiful Enterprise SaaS** — Fortune-100 aesthetic. No "healthcare software" ugliness.

See `docs/10-UI_DESIGN_SYSTEM.md` for complete tokens, components, patterns, and Figma-to-code guidance.

---

## 9. Release Roadmap (High-Level)

**Phase 0 — Foundation (Weeks 1-6)**
- Monorepo, design system, core member + formulary + pricing services
- Claims adjudication v1 (real-time engine)
- Executive + Member portals MVP

**Phase 1 — Commercial Core (Weeks 7-16)**
- Full claims + PA + appeals lifecycle
- Pharmacy + Provider portals
- AI Assistant v1 + FWA scoring
- Prior auth automation
- Multi-tenant isolation & SSO

**Phase 2 — Intelligence & Scale (Weeks 17-28)**
- Specialty + Adherence platforms
- Advanced pricing/rebate engine
- Network optimization
- Full AI suite (RAG, predictive models)
- Performance at 1M+ claims/day

**Phase 3 — Ecosystem & Expansion**
- Marketplace integrations, white-label, international (Canada, UK NHS-style)

---

## 10. Out of Scope (for v1.0)

- Direct member mobile native apps (PWA + responsive web first)
- International drug pricing outside US
- Veterinary benefits
- Full retail pharmacy inventory management (interface only)

---

## 11. Risks & Mitigations

| Risk                              | Likelihood | Impact | Mitigation                                                                 |
|-----------------------------------|------------|--------|----------------------------------------------------------------------------|
| Regulatory change (IRA, PBM reform) | High      | High   | Modular rules engine + rapid configuration + policy team embedded          |
| Data quality from trading partners | Medium    | High   | Strong validation, reconciliation jobs, human-in-loop exception queues     |
| AI hallucination / bias           | Medium    | High   | Heavy grounding + RAG + human oversight + continuous eval + red teaming    |
| Scale / latency at 50M members    | Medium    | High   | Partitioned data model + read replicas + caching strategy + load testing   |
| Security incident / breach        | Low       | Critical | Zero-trust, encryption, continuous pen-testing, insurance, incident response |

---

## 12. Appendices

- Appendix A: Detailed User Stories (Epic → Story map in Jira)
- Appendix B: Data Dictionary (see Database Design doc)
- Appendix C: Rule Catalog (200+ adjudication rules)
- Appendix D: Sample Plan Benefit Designs
- Appendix E: Competitive Landscape & Differentiation

**End of PRD v1.0**

This document, combined with the Architecture, Database, Security, and AI specifications, provides a complete blueprint for building a best-in-class commercial PBM.
