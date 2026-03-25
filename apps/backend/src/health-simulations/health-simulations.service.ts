import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSimulationDto } from './dto/health-simulation.dto';

@Injectable()
export class HealthSimulationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateSimulationDto) {
    const simulationResult = this.calculateSimulationResult(dto.input);

    return this.prisma.health_simulations.create({
      data: {
        user_id: userId,
        simulation_input: dto.input as any,
        simulation_result: simulationResult as any,
      },
    });
  }

  async findAllByUser(userId: number, limit = 30, offset = 0) {
    return this.prisma.health_simulations.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
      take: limit,
      skip: offset,
    });
  }

  async findOne(id: number, userId: number) {
    const simulation = await this.prisma.health_simulations.findFirst({
      where: { id, user_id: userId },
    });
    if (!simulation) {
      throw new NotFoundException('模拟记录不存在');
    }
    return simulation;
  }

  async delete(id: number, userId: number) {
    await this.findOne(id, userId);
    return this.prisma.health_simulations.delete({
      where: { id },
    });
  }

  private calculateSimulationResult(input: {
    daily_exercise_minutes: number;
    sleep_hours: number;
    sugar_intake: number;
    daily_calories: number;
  }) {
    const bmiChange = Number(
      (
        (input.daily_exercise_minutes - 30) * 0.01 -
        (input.sleep_hours - 7) * 0.1
      ).toFixed(1)
    );

    let bloodPressureChange: string;
    if (input.daily_exercise_minutes > 45) {
      bloodPressureChange = '-5/-3';
    } else if (input.daily_exercise_minutes > 30) {
      bloodPressureChange = '-3/-2';
    } else {
      bloodPressureChange = '0/0';
    }

    const diabetesRisk = Math.round(
      -(input.daily_exercise_minutes / 60) * 10 -
        (input.sugar_intake / 100) * 5
    );
    const heartDiseaseRisk = Math.round(
      -(input.daily_exercise_minutes / 60) * 8
    );
    const hypertensionRisk = Math.round(
      -(input.sleep_hours - 7) * 5
    );

    return {
      bmi_change: bmiChange,
      blood_pressure_change: bloodPressureChange,
      disease_risk_change: {
        diabetes: diabetesRisk,
        heart_disease: heartDiseaseRisk,
        hypertension: hypertensionRisk,
      },
    };
  }
}
