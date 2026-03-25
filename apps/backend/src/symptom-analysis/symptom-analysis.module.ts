import { Module } from '@nestjs/common';
import { SymptomAnalysisController } from './symptom-analysis.controller';
import { SymptomAnalysisService } from './symptom-analysis.service';

@Module({
  controllers: [SymptomAnalysisController],
  providers: [SymptomAnalysisService],
  exports: [SymptomAnalysisService],
})
export class SymptomAnalysisModule {}
