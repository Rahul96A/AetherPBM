# AetherPBM AI & Machine Learning Architecture

**Version 1.0 — Production-Grade Clinical & Operational Intelligence**

## 1. Philosophy

AI in AetherPBM is not a black box bolted on. It is deeply integrated, explainable, continuously evaluated, and always subordinate to human clinical and financial accountability.

Every AI output that can affect a claim decision, prior auth, or member communication must be:
- Grounded (RAG + rules)
- Explainable (SHAP + natural language rationale)
- Auditable (full lineage stored)
- Overridable (human always wins)

## 2. AI Capability Portfolio (10 Core Modules)

1. **Fraud, Waste & Abuse (FWA) Detection Engine**
2. **Claims Risk Prediction & Triage**
3. **Prescription Abuse & Doctor Shopping Detection**
4. **Drug Recommendation & Therapeutic Interchange Engine**
5. **Generic / Biosimilar Substitution Opportunity Scoring**
6. **Adherence Prediction & Intervention Prioritization**
7. **Cost Optimization & Plan Design Simulator**
8. **Clinical Decision Support (Real-time + Chart Review)**
9. **Conversational AI Assistant (role-aware)**
10. **Executive Narrative & Anomaly Insights Generator**

## 3. Technical Layers

### 3.1 Data & Feature Platform
- **Feature Store**: Real-time features (current accumulators, recent claims, adherence trajectory) in Redis + Feast for batch.
- **Vector Store**: pgvector in operational Postgres for RAG (policy docs, criteria, drug monographs, member notes).
- **Event Lake**: All clinical & financial events land in Kafka → feature computation jobs.

### 3.2 Model Serving
- Primary: Self-hosted or Azure OpenAI / AWS Bedrock (GPT-4o class + Claude 3.5 + Llama 3.1 70B variants)
- Lightweight / low-latency: Fine-tuned smaller models or distilled models for real-time scoring (fraud, adherence)
- Python sidecar services for heavy ML (scikit-learn, XGBoost, PyTorch). Exposed via gRPC or REST to TypeScript services.

### 3.3 Agent & Workflow Orchestration
We implement **LangGraph-style stateful agent workflows** directly in TypeScript (with Python fallbacks for complex reasoning).

Key agent types:
- **ClaimInvestigatorAgent**
- **PriorAuthDecisionAgent**
- **TherapyOptimizationAgent**
- **MemberSupportAgent**
- **ExecutiveAnalystAgent**

Each agent has:
- Tools (database queries, pricing engine, formulary lookup, external knowledge)
- Memory (short-term per conversation + long-term vector memory)
- Guardrails (never suggest off-formulary without clear savings + safety note, never override hard safety rules)

### 3.4 RAG Architecture (Critical for Clinical Safety)

```
User Question
   │
   ▼
Query Rewriter + Intent Classifier
   │
   ▼
Hybrid Retrieval (vector + keyword + metadata filters)
   ├─ Policy documents (tenant-specific)
   ├─ Formulary clinical criteria
   ├─ FDA / compendia labels
   ├─ Member longitudinal history (summarized + embedded)
   └─ Recent claims & PA decisions
   │
   ▼
Reranker (cross-encoder)
   │
   ▼
Context Assembly + Citation Tracking
   │
   ▼
LLM Generation (with strict system prompt + few-shot + tool use)
   │
   ▼
Post-processing: Hallucination detector + policy validator
   │
   ▼
Response + Sources + Confidence + "Would you like me to take action?"
```

Every citation is stored and clickable in the UI.

## 4. Model Cards & Evaluation

Every production model has a living model card:
- Intended use
- Training data summary (no PHI leakage)
- Performance metrics on hold-out + production shadow
- Known limitations & failure modes
- Fairness & bias testing results
- Human oversight requirements

Continuous evaluation pipeline runs nightly on production traffic (shadow mode + human review sample).

## 5. Real-Time vs Batch

| Use Case                    | Latency Target | Approach                     |
|-----------------------------|----------------|------------------------------|
| Fraud score on claim        | < 40ms        | Lightweight model + rules    |
| PA auto-approval probability| < 250ms       | Gradient boosted + LLM judge |
| Adherence risk (on refill)  | < 300ms       | Feature vector + model       |
| Executive narrative         | 3-8 seconds   | Full agentic RAG             |
| Drug alternative search     | < 600ms       | Vector + pricing engine      |

## 6. Integration in the Platform

- **Claims Service** calls AI Service synchronously for fraud score before final decision.
- **Prior Auth Service** runs automated clinical criteria matching + risk model before queueing to human.
- **AI Assistant** is available in every portal (context-aware by role and current screen).
- **Adherence Service** triggers interventions via Notification Service based on model output.

## 7. Safety, Guardrails & Red Teaming

- Constitutional AI / self-critique patterns
- Hard-coded clinical safety rules that override any model output
- Prompt injection & jailbreak detection at the gateway
- Red team exercises every quarter (internal + external specialists)
- "Kill switch" — ability to disable any model or entire capability in < 30 seconds

## 8. Cost & Performance Controls

- Intelligent routing: small/fast model for simple queries, large model only when necessary
- Caching of embeddings + LLM responses (semantic cache)
- Budget per tenant + per user per day
- Token usage, latency, and cost telemetry exposed in Executive dashboard

## 9. Roadmap (Post v1.0)

- Multi-modal (vision for prescription images, prior auth faxes)
- Reinforcement learning from human feedback (RLHF) on pharmacist and medical director decisions
- Causal inference for formulary and benefit design impact
- Synthetic data generation for rare disease and low-volume plans

---

**AI is a force multiplier for clinical and operational excellence — never a replacement for accountability.**

The AetherPBM AI architecture is built to survive the most stringent regulatory, legal, and clinical scrutiny while delivering transformative value.
