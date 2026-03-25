import { Module } from '@nestjs/common';
import { HealthSimulationsController } from './health-simulations.controller';
import { HealthSimulationsService } from './health-simulations.service';

@Module({
  controllers: [HealthSimulationsController],
  providers: [HealthSimulationsService],
  exports: [HealthSimulationsService],
})
export class HealthSimulationsModule {}
