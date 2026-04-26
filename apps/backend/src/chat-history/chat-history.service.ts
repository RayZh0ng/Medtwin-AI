import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { AiPromptsService } from '../ai-prompts/ai-prompts.service';
import { AIService } from '../ai/ai.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateChatHistoryDto, QueryChatHistoryDto } from './dto/chat-history.dto';

@Injectable()
export class ChatHistoryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AIService,
    private readonly prompts: AiPromptsService
  ) {}

  async sendMessage(userId: number, message: string) {
    const result = await this.aiService.chat({
      system: this.prompts.healthAssistantSystem,
      prompt: message,
    });

    const chat = await this.prisma.chat_history.create({
      data: {
        user_id: BigInt(userId),
        question: message,
        answer: result.text,
        metadata: result.usage ? { tokens: result.usage } : undefined,
      },
    });

    return {
      id: Number(chat.id),
      question: chat.question,
      answer: chat.answer,
      created_at: chat.created_at,
      usage: result.usage,
    };
  }

  async findAll(userId: number, query: QueryChatHistoryDto) {
    let limit = Number(query.limit ?? 20);
    let offset = Number(query.offset ?? 0);
    if (!Number.isFinite(limit) || limit < 1) limit = 20;
    if (limit > 100) limit = 100;
    if (!Number.isFinite(offset) || offset < 0) offset = 0;

    const [records, total] = await Promise.all([
      this.prisma.chat_history.findMany({
        where: { user_id: BigInt(userId) },
        orderBy: { created_at: 'desc' },
        skip: offset,
        take: limit,
      }),
      this.prisma.chat_history.count({
        where: { user_id: BigInt(userId) },
      }),
    ]);

    return {
      data: records.map((r) => ({
        id: Number(r.id),
        question: r.question,
        answer: r.answer,
        metadata: r.metadata,
        created_at: r.created_at,
      })),
      total,
      limit,
      offset,
    };
  }

  async findOne(id: number, userId: number) {
    const record = await this.prisma.chat_history.findFirst({
      where: { id: BigInt(id), user_id: BigInt(userId) },
    });

    if (!record) {
      throw new NotFoundException('聊天记录不存在');
    }

    return {
      id: Number(record.id),
      question: record.question,
      answer: record.answer,
      metadata: record.metadata,
      created_at: record.created_at,
    };
  }

  async delete(id: number, userId: number) {
    const record = await this.prisma.chat_history.findFirst({
      where: { id: BigInt(id), user_id: BigInt(userId) },
    });

    if (!record) {
      throw new NotFoundException('聊天记录不存在');
    }

    await this.prisma.chat_history.delete({ where: { id: BigInt(id) } });
    return { message: '删除成功' };
  }

  async deleteAll(userId: number) {
    await this.prisma.chat_history.deleteMany({
      where: { user_id: BigInt(userId) },
    });
    return { message: '清空成功' };
  }

  async saveMessage(userId: number, dto: CreateChatHistoryDto) {
    const chat = await this.prisma.chat_history.create({
      data: {
        user_id: BigInt(userId),
        question: dto.question ?? '',
        answer: dto.answer ?? '',
        metadata:
          dto.metadata === undefined || dto.metadata === null
            ? undefined
            : (JSON.parse(JSON.stringify(dto.metadata)) as Prisma.InputJsonValue),
      },
    });
    return {
      id: Number(chat.id),
      question: chat.question,
      answer: chat.answer,
      metadata: chat.metadata,
      created_at: chat.created_at,
    };
  }
}
