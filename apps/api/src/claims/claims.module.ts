import { Module } from '@nestjs/common';
import { ClaimsController } from './claims.controller';
import { ClaimsService } from './claims.service';
import { LiveGateway } from '../live/live.gateway';

@Module({
  controllers: [ClaimsController],
  providers: [ClaimsService, LiveGateway],
  exports: [ClaimsService],
})
export class ClaimsModule {}
