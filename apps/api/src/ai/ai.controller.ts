import { Controller, Post, Body } from '@nestjs/common';
import { AiService } from './ai.service';

@Controller('api/ai')
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Post('ask')
  ask(@Body() body: { question: string }) {
    return this.ai.ask(body.question || '');
  }
}
