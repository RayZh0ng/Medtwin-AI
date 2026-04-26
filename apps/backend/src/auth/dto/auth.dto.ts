import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const GENDERS = ['male', 'female', 'other'] as const;
const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;

export class RegisterDto {
  @ApiProperty({ description: '用户名', example: 'zhangsan' })
  @IsNotEmpty({ message: '用户名不能为空' })
  @IsString()
  @MinLength(3, { message: '用户名至少3个字符' })
  @MaxLength(50, { message: '用户名最多50个字符' })
  username: string;

  @ApiProperty({ description: '邮箱', example: 'zhangsan@example.com' })
  @IsNotEmpty({ message: '邮箱不能为空' })
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  email: string;

  @ApiProperty({ description: '密码', example: 'SecurePass123' })
  @IsNotEmpty({ message: '密码不能为空' })
  @IsString()
  @MinLength(6, { message: '密码至少6个字符' })
  @MaxLength(100, { message: '密码最多100个字符' })
  password: string;

  @ApiPropertyOptional({ description: '年龄' })
  @IsOptional()
  @IsNumber()
  age?: number;

  @ApiPropertyOptional({ description: '性别', enum: GENDERS })
  @IsOptional()
  @IsEnum(GENDERS)
  gender?: string;

  @ApiPropertyOptional({ description: '身高 (cm)' })
  @IsOptional()
  @IsNumber()
  height?: number;

  @ApiPropertyOptional({ description: '体重 (kg)' })
  @IsOptional()
  @IsNumber()
  weight?: number;

  @ApiPropertyOptional({ description: '家族病史' })
  @IsOptional()
  @IsString()
  family_history?: string;

  @ApiPropertyOptional({ description: '是否怀孕（可空表示未知/不适用）' })
  @IsOptional()
  @IsBoolean()
  pregnancy?: boolean;

  @ApiPropertyOptional({ description: '用药信息', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  medications?: string[];

  @ApiPropertyOptional({ description: '过敏信息', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergies?: string[];

  @ApiPropertyOptional({ description: '健康状况（最长300字）' })
  @IsOptional()
  @IsString()
  @MaxLength(300, { message: '健康状况最多300个字符' })
  health_status?: string;

  @ApiPropertyOptional({ description: '血型', enum: BLOOD_TYPES })
  @IsOptional()
  @IsEnum(BLOOD_TYPES)
  blood_type?: string;
}

export class LoginDto {
  @ApiProperty({ description: '用户名或邮箱', example: 'zhangsan' })
  @IsNotEmpty({ message: '请输入用户名或邮箱' })
  @IsString()
  username: string;

  @ApiProperty({ description: '密码', example: 'SecurePass123' })
  @IsNotEmpty({ message: '密码不能为空' })
  @IsString()
  password: string;
}

export class UpdateProfileDto {
  @ApiPropertyOptional({ description: '用户名' })
  @IsOptional()
  @IsString()
  @MinLength(3, { message: '用户名至少3个字符' })
  @MaxLength(50)
  username?: string;

  @ApiPropertyOptional({ description: '年龄' })
  @IsOptional()
  @IsNumber()
  age?: number;

  @ApiPropertyOptional({ description: '性别', enum: GENDERS })
  @IsOptional()
  @IsEnum(GENDERS)
  gender?: string;

  @ApiPropertyOptional({ description: '身高 (cm)' })
  @IsOptional()
  @IsNumber()
  height?: number;

  @ApiPropertyOptional({ description: '体重 (kg)' })
  @IsOptional()
  @IsNumber()
  weight?: number;

  @ApiPropertyOptional({ description: '家族病史' })
  @IsOptional()
  @IsString()
  family_history?: string;

  @ApiPropertyOptional({ description: '是否怀孕（可空表示未知/不适用）' })
  @IsOptional()
  @IsBoolean()
  pregnancy?: boolean;

  @ApiPropertyOptional({ description: '用药信息', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  medications?: string[];

  @ApiPropertyOptional({ description: '过敏信息', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergies?: string[];

  @ApiPropertyOptional({ description: '健康状况（最长300字）' })
  @IsOptional()
  @IsString()
  @MaxLength(300, { message: '健康状况最多300个字符' })
  health_status?: string;

  @ApiPropertyOptional({ description: '血型', enum: BLOOD_TYPES })
  @IsOptional()
  @IsEnum(BLOOD_TYPES)
  blood_type?: string;
}

export class ChangePasswordDto {
  @ApiProperty({ description: '当前密码' })
  @IsNotEmpty({ message: '当前密码不能为空' })
  @IsString()
  currentPassword: string;

  @ApiProperty({ description: '新密码' })
  @IsNotEmpty({ message: '新密码不能为空' })
  @IsString()
  @MinLength(6, { message: '新密码至少6个字符' })
  @MaxLength(100)
  newPassword: string;
}
