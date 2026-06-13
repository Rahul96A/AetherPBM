/**
 * Rich synthetic data seed for AetherPBM
 * Generates realistic tenants, members, pharmacies, drugs, formularies, and claims.
 * Uses the real shared adjudication engine so seeded claims look authentic.
 */
import { PrismaClient } from '@prisma/client';
import { adjudicateClaim } from '@aether/shared';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting AetherPBM rich seed...');

  // Clean (dev only)
  await prisma.claim.deleteMany();
  await prisma.memberBenefit.deleteMany();
  await prisma.member.deleteMany();
  await prisma.pharmacy.deleteMany();
  await prisma.drug.deleteMany();
  await prisma.formularyEntry.deleteMany();
  await prisma.formularyVersion.deleteMany();
  await prisma.tenant.deleteMany();

  const tenant = await prisma.tenant.create({
    data: {
      name: 'Aether National PBM',
      slug: 'aether-national',
      type: 'PBM',
      config: { autoAdjudicationTarget: 0.94 },
    },
  });

  // Create a bunch of drugs
  const drugs = await Promise.all(
    Array.from({ length: 120 }).map((_, i) =>
      prisma.drug.create({
        data: {
          ndc: `00000${String(100000 + i).slice(0, 6)}`,
          name: i % 3 === 0 ? `BrandDrug-${i}` : `GenericDrug-${i}`,
          genericName: `gen-${i}`,
          strength: ['5mg', '10mg', '20mg', '40mg'][i % 4],
          isBrand: i % 3 === 0,
          isSpecialty: i % 12 === 0,
        },
      }),
    ),
  );

  // Formulary
  const fv = await prisma.formularyVersion.create({
    data: { tenantId: tenant.id, version: 20263, name: '2026.3 Standard', status: 'ACTIVE', effectiveFrom: new Date('2026-06-01') },
  });

  for (const drug of drugs.slice(0, 80)) {
    await prisma.formularyEntry.create({
      data: {
        tenantId: tenant.id,
        formularyVersionId: fv.id,
        drugId: drug.id,
        tier: drug.isSpecialty ? 'SPECIALTY' : (drug.isBrand ? 'PREFERRED_BRAND' : 'GENERIC'),
        copay: drug.isSpecialty ? 120 : (drug.isBrand ? 45 : 12),
        priorAuthRequired: drug.isSpecialty,
      },
    });
  }

  // Pharmacies
  const pharmacies = await Promise.all(
    Array.from({ length: 45 }).map((_, i) =>
      prisma.pharmacy.create({
        data: {
          npi: `1${String(1000000000 + i)}`,
          name: `Pharmacy Network ${i + 1}`,
          type: i % 5 === 0 ? 'SPECIALTY' : 'RETAIL',
          address: { city: 'Demo City', state: 'CA', zip: '90210' },
          performanceScore: 75 + Math.random() * 23,
        },
      }),
    ),
  );

  // Members + benefits + claims
  console.log('Generating members and claims (this uses the real adjudication engine)...');

  for (let m = 0; m < 180; m++) {
    const member = await prisma.member.create({
      data: {
        tenantId: tenant.id,
        memberId: `AET-${8000000 + m}`,
        firstName: ['Maria', 'James', 'Sofia', 'David', 'Elena', 'Marcus'][m % 6],
        lastName: ['Gonzalez', 'Patel', 'Chen', 'Ramirez', 'Voss', 'Rivera'][m % 6],
        dateOfBirth: new Date(1955 + (m % 45), (m % 12), 10),
        eligibilityStatus: 'ACTIVE',
        effectiveDate: new Date('2025-01-01'),
      },
    });

    await prisma.memberBenefit.create({
      data: {
        tenantId: tenant.id,
        memberId: member.id,
        planId: 'PPO-GOLD-2026',
        deductible: 1500,
        oopMax: 4500,
        currentDeductible: Math.floor(Math.random() * 600),
        currentOop: Math.floor(Math.random() * 900),
        phase: 'INITIAL',
        effectiveFrom: new Date('2026-01-01'),
      },
    });

    // 3-8 claims per member
    const claimCount = 3 + Math.floor(Math.random() * 6);
    for (let c = 0; c < claimCount; c++) {
      const drug = drugs[Math.floor(Math.random() * drugs.length)];
      const pharm = pharmacies[Math.floor(Math.random() * pharmacies.length)];
      const billed = drug.isSpecialty ? 4500 + Math.random() * 6000 : 80 + Math.random() * 620;

      const adjudication = adjudicateClaim({
        claim: {
          claimNumber: `CLM-${9000000 + m * 10 + c}`,
          memberId: member.id,
          pharmacyId: pharm.id,
          drugId: drug.id,
          billedAmount: Math.round(billed * 100) / 100,
          quantity: drug.isSpecialty ? 1 : 30,
          daysSupply: drug.isSpecialty ? 28 : 30,
          tenantId: tenant.id,
          memberName: `${member.firstName} ${member.lastName}`,
          pharmacyName: pharm.name,
          drugName: drug.name,
          ndc: drug.ndc,
          dateOfService: '2026-06-12',
        } as any,
        member: { id: member.id, eligibilityStatus: 'ACTIVE' } as any,
        benefits: {
          memberId: member.id,
          planId: 'PPO-GOLD-2026',
          currentDeductible: 320,
          deductible: 1500,
          currentOop: 780,
          oopMax: 4500,
          phase: 'INITIAL',
        } as any,
        formularyEntry: {
          drugId: drug.id,
          tier: drug.isSpecialty ? 'SPECIALTY' : 'PREFERRED_BRAND',
          copay: drug.isSpecialty ? 120 : 45,
          priorAuthRequired: false,
          preferredAlternatives: [],
        } as any,
        pharmacy: { id: pharm.id, performanceScore: pharm.performanceScore || 88 } as any,
        drug: { id: drug.id, name: drug.name, isSpecialty: !!drug.isSpecialty, isBrand: !!drug.isBrand } as any,
        contractRate: 0.17,
      });

      await prisma.claim.create({
        data: {
          tenantId: tenant.id,
          claimNumber: `CLM-${9000000 + m * 10 + c}`,
          memberId: member.id,
          pharmacyId: pharm.id,
          drugId: drug.id,
          dateOfService: new Date('2026-06-12'),
          quantity: drug.isSpecialty ? 1 : 30,
          daysSupply: 30,
          billedAmount: Math.round(billed * 100) / 100,
          allowedAmount: adjudication.pricing.allowedAmount,
          planPaid: adjudication.pricing.planPaid,
          memberPaid: adjudication.pricing.memberPaid,
          status: adjudication.status,
          fraudScore: adjudication.fraudScore,
          fraudFlags: adjudication.fraudFlags,
          adjudicationReason: adjudication.decisionReason,
          adjudicatedAt: new Date(),
        },
      });
    }
  }

  console.log('✅ Seed complete. Rich dataset loaded.');
  console.log(`   Tenants: 1 | Members: ~180 | Claims: many hundreds | Drugs: 120 | Pharmacies: 45`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
