import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSymptomAnalysisDto, UpdateSymptomAnalysisDto } from './dto/symptom-analysis.dto';

@Injectable()
export class SymptomAnalysisService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateSymptomAnalysisDto) {
    return this.prisma.symptom_analysis.create({
      data: {
        user_id: userId,
        symptom_text: dto.symptom_text,
        image_url: dto.image_url,
        duration: dto.duration,
        pain_level: dto.pain_level,
        ai_result: dto.ai_result as any,
        risk_level: dto.risk_level,
        suggestions: dto.suggestions,
      },
    });
  }

  async findAllByUser(userId: number, limit = 30, offset = 0) {
    return this.prisma.symptom_analysis.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
      take: limit,
      skip: offset,
    });
  }

  async findOne(id: number, userId: number) {
    const analysis = await this.prisma.symptom_analysis.findFirst({
      where: { id, user_id: userId },
    });
    if (!analysis) {
      throw new NotFoundException('症状分析不存在');
    }
    return analysis;
  }

  async update(id: number, userId: number, dto: UpdateSymptomAnalysisDto) {
    await this.findOne(id, userId);
    return this.prisma.symptom_analysis.update({
      where: { id },
      data: {
        symptom_text: dto.symptom_text,
        image_url: dto.image_url,
        duration: dto.duration,
        pain_level: dto.pain_level,
        ai_result: dto.ai_result as any,
        risk_level: dto.risk_level,
        suggestions: dto.suggestions,
      },
    });
  }

  async delete(id: number, userId: number) {
    await this.findOne(id, userId);
    return this.prisma.symptom_analysis.delete({
      where: { id },
    });
  }

  async findByRiskLevel(userId: number, riskLevel: string) {
    return this.prisma.symptom_analysis.findMany({
      where: { user_id: userId, risk_level: riskLevel },
      orderBy: { created_at: 'desc' },
    });
  }
}
