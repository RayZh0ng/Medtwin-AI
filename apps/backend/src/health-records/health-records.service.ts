import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateHealthRecordDto, UpdateHealthRecordDto } from './dto/health-record.dto';

@Injectable()
export class HealthRecordsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateHealthRecordDto) {
    return this.prisma.health_records.create({
      data: {
        user_id: BigInt(userId),
        blood_pressure: dto.blood_pressure,
        blood_sugar: dto.blood_sugar,
        heart_rate: dto.heart_rate,
        weight: dto.weight,
        sleep_hours: dto.sleep_hours,
        exercise_minutes: dto.exercise_minutes,
        record_date: dto.record_date ? new Date(dto.record_date) : new Date(),
      },
    });
  }

  async findAllByUser(userId: number, limit = 30, offset = 0) {
    return this.prisma.health_records.findMany({
      where: { user_id: BigInt(userId) },
      orderBy: { record_date: 'desc' },
      take: limit,
      skip: offset,
    });
  }

  async findOne(id: number, userId: number) {
    const record = await this.prisma.health_records.findFirst({
      where: { id: BigInt(id), user_id: BigInt(userId) },
    });
    if (!record) {
      throw new NotFoundException('健康记录不存在');
    }
    return record;
  }

  async update(id: number, userId: number, dto: UpdateHealthRecordDto) {
    await this.findOne(id, userId);
    return this.prisma.health_records.update({
      where: { id: BigInt(id) },
      data: {
        blood_pressure: dto.blood_pressure,
        blood_sugar: dto.blood_sugar,
        heart_rate: dto.heart_rate,
        weight: dto.weight,
        sleep_hours: dto.sleep_hours,
        exercise_minutes: dto.exercise_minutes,
        updated_at: new Date(),
      },
    });
  }

  async delete(id: number, userId: number) {
    await this.findOne(id, userId);
    return this.prisma.health_records.delete({
      where: { id: BigInt(id) },
    });
  }

  async getStatistics(userId: number, startDate?: Date, endDate?: Date) {
    const where: any = { user_id: BigInt(userId) };
    if (startDate || endDate) {
      where.record_date = {};
      if (startDate) where.record_date.gte = startDate;
      if (endDate) where.record_date.lte = endDate;
    }

    const records = await this.prisma.health_records.findMany({
      where,
      orderBy: { record_date: 'desc' },
    });

    if (records.length === 0) {
      return null;
    }

    const calcAvg = (key: string) => {
      const values = records
        .map((r) => r[key as keyof typeof r])
        .filter((v): v is number => typeof v === 'number');
      if (values.length === 0) return null;
      return values.reduce((a, b) => a + b, 0) / values.length;
    };

    return {
      avg_blood_sugar: calcAvg('blood_sugar'),
      avg_heart_rate: calcAvg('heart_rate'),
      avg_weight: calcAvg('weight'),
      avg_sleep_hours: calcAvg('sleep_hours'),
      avg_exercise_minutes: calcAvg('exercise_minutes'),
      total_records: records.length,
      latest_record: records[0],
    };
  }
}
