import { Module } from '@nestjs/common';
import { ClaimsModule } from './claims/claims.module';
import { AiModule } from './ai/ai.module';
import { LiveGateway } from './live/live.gateway';

@Module({
  imports: [ClaimsModule, AiModule],
  providers: [LiveGateway],
})
export class AppModule {}
