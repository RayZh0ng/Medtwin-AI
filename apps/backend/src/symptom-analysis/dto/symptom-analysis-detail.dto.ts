import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SymptomDetailSectionDto {
  @ApiPropertyOptional({ description: '症状描述全文' })
  text?: string | null;

  @ApiPropertyOptional({ description: '持续时间' })
  duration?: string | null;

  @ApiPropertyOptional({ description: '疼痛程度 1-10' })
  pain_level?: number | null;

  @ApiPropertyOptional({ description: '症状图片 URL' })
  image_url?: string | null;
}

export class PossibleConditionItemDto {
  @ApiProperty()
  name!: string;

  @ApiProperty()
  probability!: number;

  @ApiPropertyOptional()
  description?: string;
}

export class AnalysisDetailSectionDto {
  @ApiPropertyOptional({ description: '风险等级 low/medium/high' })
  risk_level?: string | null;

  @ApiPropertyOptional({ type: [PossibleConditionItemDto] })
  possible_conditions?: PossibleConditionItemDto[];

  @ApiPropertyOptional({ type: [String], description: 'AI 返回的建议条目' })
  suggestions_list?: string[];

  @ApiPropertyOptional({ type: [String], description: '推荐行动' })
  recommended_actions?: string[];

  @ApiPropertyOptional({ description: '原始 ai_result（含 error 等）' })
  raw?: Record<string, unknown>;
}

export class SymptomAnalysisDetailResponseDto {
  @ApiProperty()
  id!: number;

  @ApiPropertyOptional()
  created_at?: Date | string | null;

  @ApiProperty({ type: SymptomDetailSectionDto })
  symptom!: SymptomDetailSectionDto;

  @ApiPropertyOptional({ description: '数据表 suggestions 列（段落）' })
  suggestions_text?: string | null;

  @ApiProperty({ type: AnalysisDetailSectionDto })
  analysis!: AnalysisDetailSectionDto;
}
