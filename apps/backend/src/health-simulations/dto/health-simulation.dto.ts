import { IsNumber, IsNotEmpty, ValidateNested } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class SimulationInputDto {
  @ApiProperty({ description: '每日运动时间 (分钟)' })
  @IsNumber()
  daily_exercise_minutes: number;

  @ApiProperty({ description: '每日睡眠时间 (小时)' })
  @IsNumber()
  sleep_hours: number;

  @ApiProperty({ description: '每日糖分摄入量 (克)' })
  @IsNumber()
  sugar_intake: number;

  @ApiProperty({ description: '每日热量摄入' })
  @IsNumber()
  daily_calories: number;
}

export class CreateSimulationDto {
  @ApiProperty({ description: '模拟输入参数' })
  @ValidateNested()
  @Type(() => SimulationInputDto)
  input: SimulationInputDto;
}
