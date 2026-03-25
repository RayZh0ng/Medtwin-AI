import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePredictionDto, UpdatePredictionDto } from './dto/disease-prediction.dto';

@Injectable()
export class DiseasePredictionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreatePredictionDto) {
    return this.prisma.disease_predictions.create({
      data: {
        user_id: userId,
        diabetes_risk: dto.diabetes_risk,
        heart_disease_risk: dto.heart_disease_risk,
        hypertension_risk: dto.hypertension_risk,
        obesity_risk: dto.obesity_risk,
        input_data: dto.input_data as any,
        prediction_date: dto.prediction_date || new Date(),
      },
    });
  }

  async findAllByUser(userId: number, limit = 30, offset = 0) {
    return this.prisma.disease_predictions.findMany({
      where: { user_id: userId },
      orderBy: { prediction_date: 'desc' },
      take: limit,
      skip: offset,
    });
  }

  async findOne(id: number, userId: number) {
    const prediction = await this.prisma.disease_predictions.findFirst({
      where: { id, user_id: userId },
    });
    if (!prediction) {
      throw new NotFoundException('疾病预测不存在');
    }
    return prediction;
  }

  async findLatest(userId: number) {
    const prediction = await this.prisma.disease_predictions.findFirst({
      where: { user_id: userId },
      orderBy: { prediction_date: 'desc' },
    });
    if (!prediction) {
      throw new NotFoundException('暂无疾病预测记录');
    }
    return prediction;
  }

  async update(id: number, userId: number, dto: UpdatePredictionDto) {
    await this.findOne(id, userId);
    return this.prisma.disease_predictions.update({
      where: { id },
      data: {
        diabetes_risk: dto.diabetes_risk,
        heart_disease_risk: dto.heart_disease_risk,
        hypertension_risk: dto.hypertension_risk,
        obesity_risk: dto.obesity_risk,
        input_data: dto.input_data as any,
      },
    });
  }

  async delete(id: number, userId: number) {
    await this.findOne(id, userId);
    return this.prisma.disease_predictions.delete({
      where: { id },
    });
  }
}
