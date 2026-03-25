import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiProperty } from '@nestjs/swagger';
import { AIService, AIRequest } from './ai.service';
import { IsOptional, IsString, IsObject } from 'class-validator';

export class AIRequestDto {
  @ApiProperty({
    description: '系统提示词，定义 AI 的角色或行为约束',
    required: false,
    example: '你是一位专业的医疗助手，请根据提供的信息给出分析。',
  })
  @IsOptional()
  @IsString()
  system?: string;

  @ApiProperty({
    description: '用户提示词，支持 {{变量名}} 模板语法，会被 data 中的值替换',
    required: true,
    example: '分析以下症状：{{symptom}}，持续时间：{{duration}}',
  })
  @IsString()
  prompt!: string;

  @ApiProperty({
    description: '模板变量数据，用于替换提示词中的 {{变量名}} 占位符',
    required: false,
    example: { symptom: '头痛', duration: '3天' },
  })
  @IsOptional()
  @IsObject()
  data?: Record<string, unknown>;

  @ApiProperty({
    description: '输出 JSON Schema，用于结构化分析。传入后 AI 将返回符合该 schema 的 JSON 对象',
    required: false,
    example: {
      type: 'object',
      properties: {
        diagnosis: { type: 'string', description: '可能的诊断' },
        confidence: { type: 'number', description: '置信度 0-1' },
      },
      required: ['diagnosis'],
    },
  })
  @IsOptional()
  @IsObject()
  schema?: object;

  @ApiProperty({
    description: '模型名称，默认使用环境变量配置的模型',
    required: false,
    example: 'gpt-4o',
  })
  @IsOptional()
  @IsString()
  model?: string;
}

@ApiTags('AI')
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AIService) {}

  @Post('chat')
  @ApiOperation({
    summary: '通用对话',
    description: '发送提示词给 AI，返回纯文本回复。支持系统提示词、变量模板替换和 token 用量统计。',
  })
  @ApiResponse({
    status: 201,
    description: '返回 AI 生成的文本回复',
    schema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'AI 生成的文本' },
        usage: {
          type: 'object',
          properties: {
            promptTokens: { type: 'number' },
            completionTokens: { type: 'number' },
            totalTokens: { type: 'number' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 500, description: 'AI 服务异常或 API 调用失败' })
  async chat(@Body() dto: AIRequestDto) {
    return this.aiService.chat(dto);
  }

  @Post('analyze')
  @ApiOperation({
    summary: '结构化分析',
    description:
      '发送分析请求给 AI，返回结构化 JSON 数据。当传入 schema 时结果严格符合 JSON Schema；不传 schema 时返回 { text } 结构。',
  })
  @ApiResponse({
    status: 201,
    description: '返回 AI 生成的结构化数据',
    schema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'AI 生成的文本内容' },
      },
    },
  })
  @ApiResponse({ status: 500, description: 'AI 服务异常或 API 调用失败' })
  async analyze(@Body() dto: AIRequestDto) {
    return this.aiService.analyze(dto);
  }
}
