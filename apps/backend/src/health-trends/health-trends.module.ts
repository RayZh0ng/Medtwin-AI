import { Module } from '@nestjs/common';
import { HealthTrendsController } from './health-trends.controller';
import { HealthTrendsService } from './health-trends.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AiModule } from '../ai/ai.module';
import { AiPromptsModule } from '../ai-prompts/ai-prompts.module';

@Module({
  imports: [PrismaModule, AiModule, AiPromptsModule],
  controllers: [HealthTrendsController],
  providers: [HealthTrendsService],
  exports: [HealthTrendsService],
})
export class HealthTrendsModule {}
