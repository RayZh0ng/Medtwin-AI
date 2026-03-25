import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMedicalReportDto, UpdateMedicalReportDto } from './dto/medical-report.dto';

@Injectable()
export class MedicalReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateMedicalReportDto) {
    return this.prisma.medical_reports.create({
      data: {
        user_id: userId,
        report_name: dto.report_name,
        report_url: dto.report_url,
        file_type: dto.file_type,
        parsed_data: dto.parsed_data as any,
        health_score: dto.health_score,
        abnormal_indicators: dto.abnormal_indicators || [],
        risk_warnings: dto.risk_warnings || [],
        status: dto.status || 'completed',
      },
    });
  }

  async findAllByUser(userId: number, limit = 30, offset = 0) {
    return this.prisma.medical_reports.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
      take: limit,
      skip: offset,
    });
  }

  async findOne(id: number, userId: number) {
    const report = await this.prisma.medical_reports.findFirst({
      where: { id, user_id: userId },
    });
    if (!report) {
      throw new NotFoundException('体检报告不存在');
    }
    return report;
  }

  async update(id: number, userId: number, dto: UpdateMedicalReportDto) {
    await this.findOne(id, userId);
    return this.prisma.medical_reports.update({
      where: { id },
      data: {
        report_name: dto.report_name,
        report_url: dto.report_url,
        parsed_data: dto.parsed_data as any,
        health_score: dto.health_score,
        abnormal_indicators: dto.abnormal_indicators,
        risk_warnings: dto.risk_warnings,
        status: dto.status,
        updated_at: new Date(),
      },
    });
  }

  async delete(id: number, userId: number) {
    await this.findOne(id, userId);
    return this.prisma.medical_reports.delete({
      where: { id },
    });
  }

  async getLatestReportWithWarnings(userId: number) {
    const reports = await this.prisma.medical_reports.findMany({
      where: {
        user_id: userId,
        risk_warnings: { isEmpty: false },
      },
      orderBy: { created_at: 'desc' },
      take: 1,
    });
    return reports[0] || null;
  }
}
