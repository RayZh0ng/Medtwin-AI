import { IsEmail, IsNotEmpty, IsOptional, IsString, IsNumber, MinLength, MaxLength, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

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

  @ApiPropertyOptional({ description: '性别', enum: ['male', 'female', 'other'] })
  @IsOptional()
  @IsEnum(['male', 'female', 'other'])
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

  @ApiPropertyOptional({ description: '性别', enum: ['male', 'female', 'other'] })
  @IsOptional()
  @IsEnum(['male', 'female', 'other'])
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
