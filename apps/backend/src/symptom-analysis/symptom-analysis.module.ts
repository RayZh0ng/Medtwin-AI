import { Module } from '@nestjs/common';
import { SymptomAnalysisController } from './symptom-analysis.controller';
import { SymptomAnalysisService } from './symptom-analysis.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AiModule } from '../ai/ai.module';
import { AiPromptsModule } from '../ai-prompts/ai-prompts.module';
import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [PrismaModule, AiModule, AiPromptsModule, UploadModule],
  controllers: [SymptomAnalysisController],
  providers: [SymptomAnalysisService],
  exports: [SymptomAnalysisService],
})
export class SymptomAnalysisModule {}
