import { IsOptional, IsString, IsNumber, IsArray, ValidateNested } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class IndicatorDto {
  @ApiPropertyOptional({ description: '指标名称' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '检测数值' })
  @IsOptional()
  @IsNumber()
  value?: number;

  @ApiPropertyOptional({ description: '单位' })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiPropertyOptional({ description: '正常范围' })
  @IsOptional()
  @IsString()
  normal_range?: string;

  @ApiPropertyOptional({ description: '状态 (normal/abnormal)' })
  @IsOptional()
  @IsString()
  status?: string;
}

export class CreateMedicalReportDto {
  @ApiPropertyOptional({ description: '报告名称' })
  @IsOptional()
  @IsString()
  report_name?: string;

  @ApiPropertyOptional({ description: '报告文件URL' })
  @IsOptional()
  @IsString()
  report_url?: string;

  @ApiPropertyOptional({ description: '文件类型' })
  @IsOptional()
  @IsString()
  file_type?: string;

  @ApiPropertyOptional({ description: '解析后的数据' })
  @IsOptional()
  @ValidateNested()
  @Type(() => ParsedDataDto)
  parsed_data?: {
    blood_sugar?: number;
    cholesterol?: number;
    uric_acid?: number;
    blood_liver_function?: number;
    indicators?: IndicatorDto[];
    health_score?: number;
    risk_warnings?: string[];
  };

  @ApiPropertyOptional({ description: '健康评分' })
  @IsOptional()
  @IsNumber()
  health_score?: number;

  @ApiPropertyOptional({ description: '异常指标列表' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  abnormal_indicators?: string[];

  @ApiPropertyOptional({ description: '风险警告列表' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  risk_warnings?: string[];

  @ApiPropertyOptional({ description: '状态' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: '报告总结' })
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiPropertyOptional({ description: '健康建议列表' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  recommendations?: string[];
}

export class ParsedDataDto {
  @ApiPropertyOptional({ description: '血糖' })
  @IsOptional()
  @IsNumber()
  blood_sugar?: number;

  @ApiPropertyOptional({ description: '胆固醇' })
  @IsOptional()
  @IsNumber()
  cholesterol?: number;

  @ApiPropertyOptional({ description: '尿酸' })
  @IsOptional()
  @IsNumber()
  uric_acid?: number;

  @ApiPropertyOptional({ description: '肝��能' })
  @IsOptional()
  @IsNumber()
  blood_liver_function?: number;

  @ApiPropertyOptional({ description: '指标列表' })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => IndicatorDto)
  indicators?: IndicatorDto[];

  @ApiPropertyOptional({ description: '健康评分' })
  @IsOptional()
  @IsNumber()
  health_score?: number;

  @ApiPropertyOptional({ description: '风险警告' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  risk_warnings?: string[];

  @ApiPropertyOptional({ description: '报告总结' })
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiPropertyOptional({ description: '健康建议列表' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  recommendations?: string[];
}

export class UpdateMedicalReportDto {
  @ApiPropertyOptional({ description: '报告名称' })
  @IsOptional()
  @IsString()
  report_name?: string;

  @ApiPropertyOptional({ description: '报告文件URL' })
  @IsOptional()
  @IsString()
  report_url?: string;

  @ApiPropertyOptional({ description: '解析后的数据' })
  @IsOptional()
  @ValidateNested()
  @Type(() => ParsedDataDto)
  parsed_data?: ParsedDataDto;

  @ApiPropertyOptional({ description: '健康评分' })
  @IsOptional()
  @IsNumber()
  health_score?: number;

  @ApiPropertyOptional({ description: '异常指标列表' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  abnormal_indicators?: string[];

  @ApiPropertyOptional({ description: '风险警告列表' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  risk_warnings?: string[];

  @ApiPropertyOptional({ description: '状态' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: '报告总结' })
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiPropertyOptional({ description: '健康建议列表' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  recommendations?: string[];
}
