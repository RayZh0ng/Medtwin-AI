import { IsOptional, IsString, IsNumber, ValidateNested, IsArray } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class PossibleDiseaseDto {
  @ApiPropertyOptional({ description: '疾病名称' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '患病概率' })
  @IsOptional()
  @IsNumber()
  probability?: number;
}

export class AiResultDto {
  @ApiPropertyOptional({ description: '可能疾病列表' })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => PossibleDiseaseDto)
  possible_diseases?: PossibleDiseaseDto[];

  @ApiPropertyOptional({ description: '风险等级 (low/medium/high)' })
  @IsOptional()
  @IsString()
  risk_level?: string;

  @ApiPropertyOptional({ description: '建议' })
  @IsOptional()
  @IsString()
  suggestions?: string;
}

export class CreateSymptomAnalysisDto {
  @ApiPropertyOptional({ description: '症状描述' })
  @IsOptional()
  @IsString()
  symptom_text?: string;

  @ApiPropertyOptional({ description: '图片URL' })
  @IsOptional()
  @IsString()
  image_url?: string;

  @ApiPropertyOptional({ description: '症状持续时间' })
  @IsOptional()
  @IsString()
  duration?: string;

  @ApiPropertyOptional({ description: '疼痛等级 (1-10)' })
  @IsOptional()
  @IsNumber()
  pain_level?: number;

  @ApiPropertyOptional({ description: 'AI分析结果' })
  @IsOptional()
  @ValidateNested()
  @Type(() => AiResultDto)
  ai_result?: AiResultDto;

  @ApiPropertyOptional({ description: '风险等级 (low/medium/high)' })
  @IsOptional()
  @IsString()
  risk_level?: string;

  @ApiPropertyOptional({ description: '建议' })
  @IsOptional()
  @IsString()
  suggestions?: string;
}

export class UpdateSymptomAnalysisDto {
  @ApiPropertyOptional({ description: '症状描述' })
  @IsOptional()
  @IsString()
  symptom_text?: string;

  @ApiPropertyOptional({ description: '图片URL' })
  @IsOptional()
  @IsString()
  image_url?: string;

  @ApiPropertyOptional({ description: '症状持续时间' })
  @IsOptional()
  @IsString()
  duration?: string;

  @ApiPropertyOptional({ description: '疼痛等级 (1-10)' })
  @IsOptional()
  @IsNumber()
  pain_level?: number;

  @ApiPropertyOptional({ description: 'AI分析结果' })
  @IsOptional()
  @ValidateNested()
  @Type(() => AiResultDto)
  ai_result?: AiResultDto;

  @ApiPropertyOptional({ description: '风险等级 (low/medium/high)' })
  @IsOptional()
  @IsString()
  risk_level?: string;

  @ApiPropertyOptional({ description: '建议' })
  @IsOptional()
  @IsString()
  suggestions?: string;
}
