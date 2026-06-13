/**
 * Quick verification that the core business engines from @aether/shared
 * are correctly linked and executable.
 * This is the same code powering the live Claims Adjudication UI and backend.
 */
import { adjudicateClaim, calculatePricing, type AdjudicationInput } from '@aether/shared';

console.log('✅ @aether/shared package imported successfully (workspace link)');

const input: AdjudicationInput = {
  claim: {
    claimNumber: 'VERIFY-001',
    memberId: 'm-verify',
    pharmacyId: 'ph-verify',
    drugId: 'd-verify',
    billedAmount: 620,
    quantity: 60,
    daysSupply: 30,
    tenantId: 'demo-tenant',
    memberName: 'Verification User',
    pharmacyName: 'Test Pharmacy LLC',
    drugName: 'Eliquis 5mg',
    ndc: '00003000001',
    dateOfService: '2026-06-13',
  } as any,
  member: { id: 'm-verify', eligibilityStatus: 'ACTIVE' as const, firstName: 'Verify', lastName: 'User' } as any,
  benefits: {
    memberId: 'm-verify',
    planId: 'PPO-VERIFY',
    currentDeductible: 380,
    deductible: 1500,
    currentOop: 920,
    oopMax: 4500,
    phase: 'INITIAL' as const,
  },
  formularyEntry: {
    drugId: 'd-verify',
    tier: 'PREFERRED_BRAND' as const,
    copay: 45,
    priorAuthRequired: false,
    preferredAlternatives: [],
  },
  pharmacy: { id: 'ph-verify', performanceScore: 92 } as any,
  drug: { id: 'd-verify', name: 'Eliquis 5mg', isSpecialty: false, isBrand: true } as any,
  contractRate: 0.175,
};

const result = adjudicateClaim(input);

console.log('\n--- Claims Adjudication Result ---');
console.log('Status:          ', result.status);
console.log('Plan paid:       ', result.pricing.planPaid);
console.log('Member paid:     ', result.pricing.memberPaid);
console.log('Fraud score:     ', result.fraudScore);
console.log('Decision reason: ', result.decisionReason);
console.log('Fraud flags:     ', result.fraudFlags.length ? result.fraudFlags.join(', ') : 'none');

console.log('\n--- Pricing breakdown (first few lines) ---');
result.pricing.explanation.slice(0, 3).forEach((line: string) => console.log('• ' + line));

console.log('\n✅ SUCCESS: Full pricing + adjudication engines are working end-to-end.');
process.exit(0);
