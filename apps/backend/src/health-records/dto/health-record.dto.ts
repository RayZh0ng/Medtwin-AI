import { IsOptional, IsString, IsNumber, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateHealthRecordDto {
  @ApiPropertyOptional({ description: '血压 (如 120/80)' })
  @IsOptional()
  @IsString()
  blood_pressure?: string;

  @ApiPropertyOptional({ description: '血糖 (mmol/L)' })
  @IsOptional()
  @IsNumber()
  blood_sugar?: number;

  @ApiPropertyOptional({ description: '心率 (bpm)' })
  @IsOptional()
  @IsNumber()
  heart_rate?: number;

  @ApiPropertyOptional({ description: '体重 (kg)' })
  @IsOptional()
  @IsNumber()
  weight?: number;

  @ApiPropertyOptional({ description: '睡眠时长 (小时)' })
  @IsOptional()
  @IsNumber()
  sleep_hours?: number;

  @ApiPropertyOptional({ description: '运动时长 (分钟)' })
  @IsOptional()
  @IsNumber()
  exercise_minutes?: number;

  @ApiPropertyOptional({ description: '记录日期' })
  @IsOptional()
  @IsDateString()
  record_date?: string;
}

export class UpdateHealthRecordDto {
  @ApiPropertyOptional({ description: '血压 (如 120/80)' })
  @IsOptional()
  @IsString()
  blood_pressure?: string;

  @ApiPropertyOptional({ description: '血糖 (mmol/L)' })
  @IsOptional()
  @IsNumber()
  blood_sugar?: number;

  @ApiPropertyOptional({ description: '心率 (bpm)' })
  @IsOptional()
  @IsNumber()
  heart_rate?: number;

  @ApiPropertyOptional({ description: '体重 (kg)' })
  @IsOptional()
  @IsNumber()
  weight?: number;

  @ApiPropertyOptional({ description: '睡眠时长 (小时)' })
  @IsOptional()
  @IsNumber()
  sleep_hours?: number;

  @ApiPropertyOptional({ description: '运动时长 (分钟)' })
  @IsOptional()
  @IsNumber()
  exercise_minutes?: number;
}
