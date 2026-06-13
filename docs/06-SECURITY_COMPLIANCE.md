# AetherPBM Security & Compliance Architecture

**Classification:** Confidential  
**Target Certifications:** HIPAA, HITRUST CSF, SOC 2 Type II, GDPR, State Privacy Laws

## 1. Security Principles

- **Zero Trust** — Never trust, always verify. Every request, every service call, every human.
- **Defense in Depth** — Multiple independent controls at network, transport, application, and data layers.
- **Least Privilege** — RBAC + ABAC. No standing privileges. Just-in-time elevation.
- **Privacy by Design** — Data minimization, purpose limitation, consent management baked in.
- **Audit Everything** — Immutable, tamper-evident logs for every access and every clinical/financial decision.

## 2. Identity & Access Management

### Authentication
- Primary: OIDC (Auth0, Okta, Azure AD, or internal IdP)
- SAML 2.0 for legacy enterprise customers (health plans, large employers)
- MFA required for all roles with access to PHI or financial functions (TOTP + WebAuthn/FIDO2)
- Passwordless magic links + passkeys for members

### Authorization
- **Coarse RBAC roles** (examples):
  - `MEMBER`, `PROVIDER`, `PHARMACIST`, `EMPLOYER_ADMIN`, `PBM_ANALYST`, `CLINICAL_PHARMACIST`, `COMPLIANCE_OFFICER`, `EXECUTIVE`, `SUPER_ADMIN`
- **Fine-grained ABAC**:
  - Attributes: `department`, `region`, `cost_center`, `drug_specialty_flag`, `member_risk_tier`
  - Policy engine evaluates `user.attributes + resource.attributes + environment` at every sensitive action
- Policy as Code: Cedar or OPA (Open Policy Agent) — reference policies in `infrastructure/policies/`

### Session & Token Management
- Short-lived access tokens (10-15 min)
- Refresh token rotation + reuse detection
- Token binding (DPoP) for high-risk flows
- Continuous session risk scoring (device fingerprint + behavior)

## 3. Data Protection

| Data Class       | At Rest                  | In Transit     | Field-Level Encryption | Notes |
|------------------|--------------------------|----------------|------------------------|-------|
| PHI (diagnosis, meds, labs) | AES-256 (KMS)           | TLS 1.3        | Yes (envelope)        | Member clinical data |
| PII (SSN, address, DOB) | AES-256                 | TLS 1.3        | Yes                   | Last-4 SSN only where needed |
| Financial (claims amounts, rates) | AES-256             | TLS 1.3        | Selective             | Contract rates highly sensitive |
| Audit Logs       | Immutable object storage + hash chain | TLS          | N/A                   | Must survive compromise of DB |

**Key Management**: AWS KMS (customer-managed keys per tenant where required) + automatic rotation.

## 4. Network & Infrastructure Security

- All traffic inside Kubernetes uses mTLS via service mesh (Istio)
- Public ingress: WAF (AWS WAF or Cloudflare), DDoS protection, geo-blocking for non-US tenants
- Private subnets only for data plane services
- Egress control via VPC endpoints + explicit allowlists
- Secrets never in code or images — external secret operator + AWS Secrets Manager / Vault

## 5. Application Security Controls

- Input validation + sanitization on every boundary (Zod + class-validator)
- SQL injection prevented by Prisma parameterized queries + RLS
- Mass assignment protection via strict DTOs
- Rate limiting per tenant + per user + per IP (Redis-backed)
- Request signing for high-value B2B integrations (webhook signatures)
- CSRF + SameSite cookies + CSP headers (strict)
- Dependency vulnerability scanning in CI (Snyk / Dependabot + OSV)

## 6. Logging, Monitoring & Incident Response

- All access to PHI is logged with actor, timestamp, purpose, resource (immutable)
- Security events (auth failures, privilege use, anomalous queries) routed to SIEM in real time
- 24x7 SOC + automated playbooks
- Automated evidence collection for audits

## 7. Compliance Controls Mapping (Summary)

| Requirement          | Implementation                                                                 |
|----------------------|--------------------------------------------------------------------------------|
| HIPAA §164.312(a)(1) | Access control — RBAC + ABAC + MFA                                             |
| HIPAA §164.312(c)(1) | Integrity — digital signatures on key documents + hash-chained audit log       |
| HIPAA §164.312(e)(1) | Transmission security — TLS 1.3 + mTLS                                         |
| HITRUST CSF          | 300+ controls covered via automated evidence + policy-as-code                  |
| GDPR Art 32          | Encryption + pseudonymization + DPIA process                                   |
| SOC 2 CC6.1 / CC7.2  | Logical access + system monitoring + change management                         |
| 42 CFR Part 2        | Special handling for substance use disorder data (consent + segmentation)      |

Full control matrix lives in `compliance/` (machine-readable for automated evidence tools).

## 8. Consent & Data Subject Rights

- Granular member consent capture (treatment, payment, operations, research, marketing)
- Self-service portal for members to view, download, and request deletion of their data
- Legal hold / litigation hold workflow for compliance
- Automated data retention enforcement + purge jobs

## 9. Third-Party & Supply Chain

- All vendors undergo security & privacy assessment (SIG + CAIQ)
- Business Associate Agreements (BAAs) executed before any PHI access
- Continuous monitoring of critical vendors (Surescripts, drug database providers, clearinghouses)
- SBOM generation + SLSA provenance for all container images

## 10. Audit & Evidence Automation

- Every control has an automated test or evidence collector
- Monthly automated compliance dashboard for internal + customer-facing trust center
- On-demand SOC 2 / HITRUST report generation

## 11. Incident Response & Breach Notification

- Documented IR plan with 15-minute initial response target
- Automated detection + human triage
- Breach notification workflows compliant with HIPAA (60-day), state laws (often 30-45 days), GDPR (72 hrs)
- Tabletop exercises quarterly + annual full simulation

---

**Security is not a feature. It is the foundation on which trust in a PBM platform is built.**

This architecture has been designed from day one to pass the most rigorous healthcare payer and government program security reviews.
