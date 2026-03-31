import { IsOptional, IsString, IsNumber, IsObject, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateChatHistoryDto {
  @ApiPropertyOptional({ description: '用户问题' })
  @IsOptional()
  @IsString()
  question?: string;

  @ApiPropertyOptional({ description: 'AI 回答' })
  @IsOptional()
  @IsString()
  answer?: string;

  @ApiPropertyOptional({ description: '元数据 (JSON)' })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

export class QueryChatHistoryDto {
  @ApiPropertyOptional({ description: '返回数量限制', example: 20 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional({ description: '偏移量', example: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  offset?: number;
}
