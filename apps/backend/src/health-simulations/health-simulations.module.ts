import { Module } from '@nestjs/common';
import { HealthSimulationsController } from './health-simulations.controller';
import { HealthSimulationsService } from './health-simulations.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AiModule } from '../ai/ai.module';
import { AiPromptsModule } from '../ai-prompts/ai-prompts.module';

@Module({
  imports: [PrismaModule, AiModule, AiPromptsModule],
  controllers: [HealthSimulationsController],
  providers: [HealthSimulationsService],
  exports: [HealthSimulationsService],
})
export class HealthSimulationsModule {}
