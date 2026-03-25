import { IsOptional, IsNumber, IsDateString, ValidateNested } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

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

  @ApiPropertyOptional({ description: '输入数据' })
  @IsOptional()
  @ValidateNested()
  @Type(() => PredictionInputDto)
  input_data?: PredictionInputDto;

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

  @ApiPropertyOptional({ description: '输入数据' })
  @IsOptional()
  @ValidateNested()
  @Type(() => PredictionInputDto)
  input_data?: PredictionInputDto;
}
