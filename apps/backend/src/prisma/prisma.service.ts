import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client';
import * as pg from 'pg';

const { Pool } = pg;

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private prisma: PrismaClient;

  constructor() {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
    // @ts-expect-error adapter-pg Pool type mismatch with @types/pg
    const adapter = new PrismaPg(pool);
    this.prisma = new PrismaClient({ adapter });
  }

  get health_records() {
    return this.prisma.health_records;
  }

  get health_simulations() {
    return this.prisma.health_simulations;
  }

  get medical_reports() {
    return this.prisma.medical_reports;
  }

  get symptom_analysis() {
    return this.prisma.symptom_analysis;
  }

  get disease_predictions() {
    return this.prisma.disease_predictions;
  }

  get users() {
    return this.prisma.users;
  }

  get chat_history() {
    return this.prisma.chat_history;
  }

  async onModuleInit() {
    await this.prisma.$connect();
  }

  async onModuleDestroy() {
    await this.prisma.$disconnect();
  }
}
