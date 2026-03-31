import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UploadModule } from './upload/upload.module';
import { PrismaModule } from './prisma/prisma.module';
import { HealthRecordsModule } from './health-records/health-records.module';
import { HealthSimulationsModule } from './health-simulations/health-simulations.module';
import { MedicalReportsModule } from './medical-reports/medical-reports.module';
import { SymptomAnalysisModule } from './symptom-analysis/symptom-analysis.module';
import { DiseasePredictionsModule } from './disease-predictions/disease-predictions.module';
import { AiModule } from './ai/ai.module';
import { AuthModule } from './auth/auth.module';
import { ChatHistoryModule } from './chat-history/chat-history.module';
import { HealthTrendsModule } from './health-trends/health-trends.module';
import { AiPromptsModule } from './ai-prompts/ai-prompts.module';

@Module({
  imports: [
    PrismaModule,
    UploadModule,
    HealthRecordsModule,
    HealthSimulationsModule,
    MedicalReportsModule,
    SymptomAnalysisModule,
    DiseasePredictionsModule,
    AiModule,
    AuthModule,
    ChatHistoryModule,
    HealthTrendsModule,
    AiPromptsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
