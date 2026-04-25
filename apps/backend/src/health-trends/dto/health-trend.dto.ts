import { IsOptional, IsString, IsNumber, IsDateString, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GetHealthTrendDto {
  @ApiPropertyOptional({ description: '开始日期 (YYYY-MM-DD)', example: '2024-01-01' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: '结束日期 (YYYY-MM-DD)', example: '2024-03-01' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: '预测天数', example: 30 })
  @IsOptional()
  @IsNumber()
  @Min(7)
  @Max(365)
  predictDays?: number;
}

export class HealthTrendResponse {
  @ApiProperty({ description: '趋势数据点' })
  data: {
    date: string;
    blood_pressure?: number;
    blood_sugar?: number;
    heart_rate?: number;
    weight?: number;
    sleep_hours?: number;
    exercise_minutes?: number;
  }[];

  @ApiProperty({ description: '未来预测数据' })
  predictions: {
    date: string;
    predicted_weight: number | null;
    predicted_blood_sugar: number | null;
    predicted_blood_pressure: number | null;
    confidence: number;
  }[];

  @ApiProperty({ description: '趋势总结' })
  summary: string;

  @ApiProperty({ description: '改善建议' })
  suggestions: string[];
}
