import { Module } from '@nestjs/common';
import { DiseasePredictionsController } from './disease-predictions.controller';
import { DiseasePredictionsService } from './disease-predictions.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AiModule } from '../ai/ai.module';
import { AiPromptsModule } from '../ai-prompts/ai-prompts.module';

@Module({
  imports: [PrismaModule, AiModule, AiPromptsModule],
  controllers: [DiseasePredictionsController],
  providers: [DiseasePredictionsService],
  exports: [DiseasePredictionsService],
})
export class DiseasePredictionsModule {}
