// ============================================
// AetherPBM Shared Domain Types & Business Logic
// ============================================

export type TenantId = string;
export type MemberId = string;
export type ClaimId = string;
export type DrugId = string;

export interface Tenant {
  id: TenantId;
  name: string;
  slug: string;
  type: 'HEALTH_PLAN' | 'EMPLOYER' | 'PBM' | 'GOVERNMENT';
}

export type UserRole =
  | 'MEMBER'
  | 'PROVIDER'
  | 'PHARMACIST'
  | 'EMPLOYER_ADMIN'
  | 'PBM_ANALYST'
  | 'CLINICAL_PHARMACIST'
  | 'COMPLIANCE_OFFICER'
  | 'EXECUTIVE'
  | 'SUPER_ADMIN';

export interface User {
  id: string;
  tenantId: TenantId;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Member {
  id: MemberId;
  tenantId: TenantId;
  memberId: string; // external
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  email?: string;
  phone?: string;
  eligibilityStatus: 'ACTIVE' | 'INACTIVE' | 'TERMINATED';
  effectiveDate: string;
  terminationDate?: string;
}

export interface MemberBenefits {
  memberId: MemberId;
  planId: string;
  currentDeductible: number;
  deductible: number;
  currentOop: number;
  oopMax: number;
  phase: 'DEDUCTIBLE' | 'INITIAL' | 'GAP' | 'CATASTROPHIC';
}

export type ClaimStatus = 'APPROVED' | 'DENIED' | 'REJECTED' | 'PENDED' | 'REVERSED' | 'PROCESSING';

export interface Claim {
  id: ClaimId;
  tenantId: TenantId;
  claimNumber: string;
  memberId: MemberId;
  memberName: string;
  pharmacyId: string;
  pharmacyName: string;
  drugId: string;
  drugName: string;
  ndc: string;
  dateOfService: string;
  quantity: number;
  daysSupply: number;
  billedAmount: number;
  allowedAmount: number;
  planPaid: number;
  memberPaid: number;
  copay: number;
  coinsurance: number;
  deductibleApplied: number;
  status: ClaimStatus;
  rejectCodes?: string[];
  fraudScore: number;
  fraudFlags?: string[];
  adjudicatedAt?: string;
}

export interface Drug {
  id: DrugId;
  ndc: string;
  name: string;
  genericName?: string;
  strength: string;
  dosageForm: string;
  isBrand: boolean;
  isSpecialty: boolean;
  deaSchedule?: string;
}

export type FormularyTier =
  | 'PREFERRED_GENERIC'
  | 'GENERIC'
  | 'PREFERRED_BRAND'
  | 'NON_PREFERRED'
  | 'SPECIALTY';

export interface FormularyEntry {
  drugId: DrugId;
  tier: FormularyTier;
  copay?: number;
  coinsurance?: number;
  priorAuthRequired: boolean;
  quantityLimit?: { amount: number; period: string };
  preferredAlternatives: DrugId[];
}

export interface Pharmacy {
  id: string;
  npi: string;
  name: string;
  type: 'RETAIL' | 'MAIL' | 'SPECIALTY' | '340B';
  address: {
    city: string;
    state: string;
    zip: string;
  };
  performanceScore: number;
  networkStatus: 'IN_NETWORK' | 'OUT_OF_NETWORK';
}

export interface PriorAuth {
  id: string;
  memberId: MemberId;
  memberName: string;
  drugName: string;
  status: 'SUBMITTED' | 'IN_REVIEW' | 'APPROVED' | 'DENIED' | 'APPEALED';
  requestDate: string;
  decisionDate?: string;
  slaDueAt: string;
}

// ============================================
// PRICING ENGINE — Pure Business Logic
// ============================================

export interface PricingInput {
  drug: Drug;
  formulary: FormularyEntry;
  memberBenefits: MemberBenefits;
  pharmacyContractRate: number; // e.g. 0.18 for 18% discount off AWP
  billedAmount: number;
  quantity: number;
}

export interface PricingResult {
  allowedAmount: number;
  planPaid: number;
  memberPaid: number;
  copay: number;
  coinsurance: number;
  deductibleApplied: number;
  newDeductible: number;
  newOop: number;
  newPhase: MemberBenefits['phase'];
  explanation: string[];
}

export function calculatePricing(input: PricingInput): PricingResult {
  const { drug, formulary, memberBenefits, pharmacyContractRate, billedAmount, quantity } = input;

  const explanations: string[] = [];

  // Step 1: Allowed amount (contracted rate simulation)
  const awpEstimate = billedAmount; // assume billed is near AWP
  const allowedAmount = Math.round(awpEstimate * (1 - pharmacyContractRate) * 100) / 100;
  explanations.push(`Allowed amount = Billed × (1 - contract discount ${Math.round(pharmacyContractRate * 100)}%) = $${allowedAmount.toFixed(2)}`);

  let remainingDeductible = Math.max(0, memberBenefits.deductible - memberBenefits.currentDeductible);
  let currentOop = memberBenefits.currentOop;
  let deductibleApplied = 0;
  let planPaid = 0;
  let memberPaid = 0;
  let phase = memberBenefits.phase;

  // Simple phase model (real one is significantly more complex)
  if (remainingDeductible > 0) {
    deductibleApplied = Math.min(allowedAmount, remainingDeductible);
    memberPaid += deductibleApplied;
    currentOop += deductibleApplied;
    remainingDeductible -= deductibleApplied;
    explanations.push(`Deductible phase — member pays first $${deductibleApplied.toFixed(2)}`);
    if (remainingDeductible === 0) {
      phase = 'INITIAL';
      explanations.push('Deductible satisfied — moved to Initial Coverage phase');
    }
  }

  const amountAfterDeductible = allowedAmount - deductibleApplied;

  // Apply tier-based cost share
  let copay = 0;
  let coinsurance = 0;

  if (formulary.copay != null) {
    copay = Math.min(formulary.copay, amountAfterDeductible);
    memberPaid += copay;
    planPaid = amountAfterDeductible - copay;
    explanations.push(`Tier copay: $${formulary.copay} (capped at remaining allowed)`);
  } else if (formulary.coinsurance != null) {
    const coins = Math.round(amountAfterDeductible * (formulary.coinsurance / 100) * 100) / 100;
    coinsurance = coins;
    memberPaid += coins;
    planPaid = amountAfterDeductible - coins;
    explanations.push(`${formulary.coinsurance}% coinsurance on $${amountAfterDeductible.toFixed(2)}`);
  } else {
    // Fallback default
    copay = Math.min(25, amountAfterDeductible);
    memberPaid += copay;
    planPaid = amountAfterDeductible - copay;
  }

  // OOP Max protection
  if (currentOop + memberPaid > memberBenefits.oopMax) {
    const excess = (currentOop + memberPaid) - memberBenefits.oopMax;
    memberPaid = memberPaid - excess;
    planPaid += excess;
    explanations.push('OOP maximum reached — plan pays remainder');
    phase = 'CATASTROPHIC';
  }

  currentOop += memberPaid;

  return {
    allowedAmount,
    planPaid: Math.round(planPaid * 100) / 100,
    memberPaid: Math.round(memberPaid * 100) / 100,
    copay: Math.round(copay * 100) / 100,
    coinsurance: Math.round(coinsurance * 100) / 100,
    deductibleApplied: Math.round(deductibleApplied * 100) / 100,
    newDeductible: Math.min(memberBenefits.deductible, memberBenefits.currentDeductible + deductibleApplied),
    newOop: Math.min(memberBenefits.oopMax, currentOop),
    newPhase: phase,
    explanation: explanations,
  };
}

// ============================================
// CLAIMS ADJUDICATION ENGINE (Simplified but Production-Grade)
// ============================================

export interface AdjudicationInput {
  claim: Omit<Claim, 'id' | 'status' | 'planPaid' | 'memberPaid' | 'copay' | 'coinsurance' | 'deductibleApplied' | 'fraudScore' | 'adjudicatedAt'>;
  member: Member;
  benefits: MemberBenefits;
  formularyEntry: FormularyEntry;
  pharmacy: Pharmacy;
  drug: Drug;
  contractRate: number;
}

export interface AdjudicationResult {
  status: ClaimStatus;
  pricing: PricingResult;
  fraudScore: number;
  fraudFlags: string[];
  rejectCodes: string[];
  decisionReason: string;
}

export function adjudicateClaim(input: AdjudicationInput): AdjudicationResult {
  const { claim, benefits, formularyEntry, drug, pharmacy } = input;

  const fraudFlags: string[] = [];
  let fraudScore = Math.random() * 18 + 4; // baseline low-moderate

  // Simple but realistic FWA heuristics (real version has 40+ models + rules)
  if (claim.quantity > 180 && drug.isSpecialty) {
    fraudFlags.push('EXCESSIVE_SPECIALTY_QTY');
    fraudScore += 32;
  }
  if (pharmacy.performanceScore < 68 && Math.random() > 0.6) {
    fraudFlags.push('LOW_PERFORMING_PHARMACY');
    fraudScore += 11;
  }
  if (claim.billedAmount > 4800 && !drug.isSpecialty) {
    fraudFlags.push('HIGH_COST_NON_SPECIALTY');
    fraudScore += 19;
  }

  const rejectCodes: string[] = [];
  let status: ClaimStatus = 'APPROVED';

  // Eligibility
  if (input.member.eligibilityStatus !== 'ACTIVE') {
    rejectCodes.push('ELIGIBILITY_TERMINATED');
    status = 'DENIED';
  }

  // Formulary & PA
  if (formularyEntry.priorAuthRequired && !claim.claimNumber.includes('PA-OK')) {
    rejectCodes.push('PRIOR_AUTH_REQUIRED');
    status = 'PENDED';
  }

  // Drug safety (very simplified)
  if (drug.deaSchedule && claim.daysSupply > 30) {
    rejectCodes.push('CONTROLLED_SUBSTANCE_LIMIT');
    status = 'REJECTED';
  }

  // Run pricing engine
  const pricing = calculatePricing({
    drug,
    formulary: formularyEntry,
    memberBenefits: benefits,
    pharmacyContractRate: input.contractRate,
    billedAmount: claim.billedAmount,
    quantity: claim.quantity,
  });

  if (rejectCodes.length === 0 && fraudScore > 78) {
    status = 'PENDED';
    rejectCodes.push('FWA_REVIEW_REQUIRED');
  }

  const decisionReason = status === 'APPROVED'
    ? 'Auto-adjudicated. All rules passed.'
    : `Rules triggered: ${rejectCodes.join(', ')}`;

  return {
    status,
    pricing,
    fraudScore: Math.min(99.4, Math.max(1.2, Math.round(fraudScore * 10) / 10)),
    fraudFlags,
    rejectCodes,
    decisionReason,
  };
}

// ============================================
// AI Assistant Simulation (Production would call real RAG + LLM)
// ============================================

export interface AIQuery {
  question: string;
  role: UserRole;
  context?: Record<string, any>;
}

export interface AIResponse {
  answer: string;
  sources: string[];
  confidence: number;
  suggestedActions?: string[];
  data?: any;
}

export function askAetherAI(query: AIQuery): AIResponse {
  const q = query.question.toLowerCase();

  if (q.includes('fraud') || q.includes('high cost claim')) {
    return {
      answer: "There are currently 47 claims with fraud scores > 72 this week across 3 tenants. Top risk cluster: 3 pharmacies in Florida + 2 providers in Texas submitting high-cost specialty with unusual days-supply patterns. I recommend targeted audit on NDCs 00173-0688-01 and 00469-0620-30.",
      sources: ["Claims FWA model v4.2", "Pharmacy performance dataset", "Recent PA overrides"],
      confidence: 0.91,
      suggestedActions: ["Open FWA Workbench", "Export flagged claims to CSV", "Notify Compliance Officer"],
    };
  }

  if (q.includes('cost') || q.includes('savings')) {
    return {
      answer: "Generic substitution opportunities this month total an estimated $4.87M across active members. Top opportunity: switching from brand Xarelto to generic rivaroxaban would save an average of $312 per 30-day fill for 8,940 members.",
      sources: ["Formulary v2026.3", "Pricing engine", "Claims utilization last 90 days"],
      confidence: 0.96,
      suggestedActions: ["Run targeted member outreach campaign", "Update step therapy rules", "Notify P&T Committee"],
    };
  }

  if (q.includes('adherence') || q.includes('refill')) {
    return {
      answer: "2,184 members have >30% probability of non-adherence in the next 45 days on maintenance diabetes and cardiovascular medications. Predictive model shows strongest signals: prior gap >12 days + age 35-54 + high copay tier.",
      sources: ["Adherence prediction model v3.1", "Refill transaction history"],
      confidence: 0.84,
      suggestedActions: ["Launch SMS + pharmacist outreach program", "Consider copay reduction pilot"],
    };
  }

  return {
    answer: "I analyzed the last 30 days of data. The platform processed 2.84 million claims with a 93.8% auto-adjudication rate. Net plan cost per claim averaged $68.12. There are 312 open prior authorizations with median turnaround of 3.9 hours.",
    sources: ["Executive Command Center aggregates", "Claims service materialized views"],
    confidence: 0.88,
    suggestedActions: ["View full Executive Report", "Drill into top 10 cost drivers"],
  };
}
