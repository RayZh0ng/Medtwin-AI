import { IsOptional, IsNumber, IsDateString, IsObject } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class PredictionInputDto {
  @ApiPropertyOptional({ description: '血糖水平' })
  @IsOptional()
  @IsNumber()
  blood_sugar?: number;

  @ApiPropertyOptional({ description: '胆固醇水平' })
  @IsOptional()
  @IsNumber()
  cholesterol?: number;

  @ApiPropertyOptional({ description: '血压' })
  @IsOptional()
  @IsNumber()
  blood_pressure?: number;

  @ApiPropertyOptional({ description: 'BMI' })
  @IsOptional()
  @IsNumber()
  bmi?: number;

  @ApiPropertyOptional({ description: '运动时长（分钟/天）' })
  @IsOptional()
  @IsNumber()
  exercise_minutes?: number;

  @ApiPropertyOptional({ description: '睡眠时长（小时/天）' })
  @IsOptional()
  @IsNumber()
  sleep_hours?: number;
}

export class CreatePredictionDto {
  @ApiPropertyOptional({ description: '糖尿病风险值 (0-100)' })
  @IsOptional()
  @IsNumber()
  diabetes_risk?: number;

  @ApiPropertyOptional({ description: '心脏病风险值 (0-100)' })
  @IsOptional()
  @IsNumber()
  heart_disease_risk?: number;

  @ApiPropertyOptional({ description: '高血压风险值 (0-100)' })
  @IsOptional()
  @IsNumber()
  hypertension_risk?: number;

  @ApiPropertyOptional({ description: '肥胖风险值 (0-100)' })
  @IsOptional()
  @IsNumber()
  obesity_risk?: number;

  @ApiPropertyOptional({
    description:
      '可选：客户端补充或覆盖字段。服务端会将用户档案、健康记录、体检报告、症状分析历史等合并为基底后再与此对象浅合并（同名键以客户端为准）。',
    type: 'object',
    additionalProperties: true,
  })
  @IsOptional()
  @IsObject()
  input_data?: Record<string, unknown>;

  @ApiPropertyOptional({ description: '预测日期' })
  @IsOptional()
  @IsDateString()
  prediction_date?: string;
}

export class UpdatePredictionDto {
  @ApiPropertyOptional({ description: '糖尿病风险值 (0-100)' })
  @IsOptional()
  @IsNumber()
  diabetes_risk?: number;

  @ApiPropertyOptional({ description: '心脏病风险值 (0-100)' })
  @IsOptional()
  @IsNumber()
  heart_disease_risk?: number;

  @ApiPropertyOptional({ description: '高血压风险值 (0-100)' })
  @IsOptional()
  @IsNumber()
  hypertension_risk?: number;

  @ApiPropertyOptional({ description: '肥胖风险值 (0-100)' })
  @IsOptional()
  @IsNumber()
  obesity_risk?: number;

  @ApiPropertyOptional({
    description: '可选：补充或覆盖写入 input_data 的字段（对象）。',
    type: 'object',
    additionalProperties: true,
  })
  @IsOptional()
  @IsObject()
  input_data?: Record<string, unknown>;
}
