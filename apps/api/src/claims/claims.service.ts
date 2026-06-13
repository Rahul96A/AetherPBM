import { Injectable } from '@nestjs/common';
import { adjudicateClaim } from '@aether/shared';

@Injectable()
export class ClaimsService {
  adjudicate(input: any) {
    // In a real system we would hydrate full member/benefits/formulary from DB here
    const mockContext = {
      member: { id: input.memberId, eligibilityStatus: 'ACTIVE' },
      benefits: {
        memberId: input.memberId,
        planId: 'PPO-2026',
        currentDeductible: 280,
        deductible: 1500,
        currentOop: 780,
        oopMax: 4500,
        phase: 'INITIAL',
      },
      formularyEntry: {
        drugId: input.drugId,
        tier: 'PREFERRED_BRAND',
        copay: 35,
        priorAuthRequired: false,
        preferredAlternatives: [],
      },
      pharmacy: { id: input.pharmacyId, performanceScore: 91 },
      drug: { id: input.drugId, name: 'Demo Drug', isSpecialty: false, isBrand: true },
      contractRate: 0.17,
    };

    const result = adjudicateClaim({
      claim: {
        ...input,
        tenantId: 'demo',
        memberName: 'Demo Member',
        pharmacyName: 'Demo Pharmacy',
        drugName: 'Demo Drug',
        ndc: '00000000000',
        dateOfService: new Date().toISOString().slice(0, 10),
      } as any,
      ...mockContext,
    } as any);

    return result;
  }
}
