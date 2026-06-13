import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ClaimsService } from './claims.service';
import { z } from 'zod';
import { LiveGateway } from '../live/live.gateway';

const ClaimInputSchema = z.object({
  claimNumber: z.string(),
  memberId: z.string(),
  pharmacyId: z.string(),
  drugId: z.string(),
  billedAmount: z.number(),
  quantity: z.number(),
  daysSupply: z.number(),
});

@Controller('api/claims')
export class ClaimsController {
  constructor(
    private readonly claimsService: ClaimsService,
    private readonly live: LiveGateway,
  ) {}

  @Post('adjudicate')
  adjudicate(@Body() body: any) {
    const input = ClaimInputSchema.parse(body);
    const result = this.claimsService.adjudicate(input);

    // Emit live event to all connected dashboards
    this.live.emitClaimAdjudicated({
      claimNumber: input.claimNumber,
      status: result.status,
      planPaid: result.pricing.planPaid,
      memberPaid: result.pricing.memberPaid,
      fraudScore: result.fraudScore,
      drugName: 'Demo Drug',
      memberName: 'Demo Member',
    });

    return { success: true, result };
  }

  @Get(':id')
  getClaim(@Param('id') id: string) {
    return { id, status: 'APPROVED', message: 'Claim detail endpoint (expand with DB)' };
  }
}
