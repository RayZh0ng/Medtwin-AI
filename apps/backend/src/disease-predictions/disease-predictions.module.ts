import { Module } from '@nestjs/common';
import { DiseasePredictionsController } from './disease-predictions.controller';
import { DiseasePredictionsService } from './disease-predictions.service';

@Module({
  controllers: [DiseasePredictionsController],
  providers: [DiseasePredictionsService],
  exports: [DiseasePredictionsService],
})
export class DiseasePredictionsModule {}
