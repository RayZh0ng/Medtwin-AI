import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto, LoginDto, UpdateProfileDto, ChangePasswordDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.users.findFirst({
      where: {
        OR: [{ username: dto.username }, { email: dto.email }],
      },
    });

    if (existing) {
      if (existing.username === dto.username) {
        throw new ConflictException('用户名已存在');
      }
      throw new ConflictException('邮箱已被注册');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.users.create({
      data: {
        username: dto.username,
        email: dto.email,
        password: hashedPassword,
        age: dto.age,
        gender: dto.gender,
        height: dto.height,
        weight: dto.weight,
        family_history: dto.family_history,
        pregnancy: dto.pregnancy,
        medications: dto.medications,
        allergies: dto.allergies,
        health_status: dto.health_status,
        blood_type: dto.blood_type,
      },
    });

    const token = this.generateToken(user.id, user.username, user.role);
    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.users.findFirst({
      where: {
        OR: [{ username: dto.username }, { email: dto.username }],
      },
    });

    if (!user) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const token = this.generateToken(user.id, user.username, user.role);
    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  async getProfile(userId: number) {
    const user = await this.prisma.users.findUnique({ where: { id: BigInt(userId) } });
    if (!user) {
      throw new NotFoundException('用户不存在');
    }
    return this.sanitizeUser(user);
  }

  async updateProfile(userId: number, dto: UpdateProfileDto) {
    const user = await this.prisma.users.update({
      where: { id: BigInt(userId) },
      data: {
        username: dto.username,
        age: dto.age,
        gender: dto.gender,
        height: dto.height,
        weight: dto.weight,
        family_history: dto.family_history,
        pregnancy: dto.pregnancy,
        medications: dto.medications,
        allergies: dto.allergies,
        health_status: dto.health_status,
        blood_type: dto.blood_type,
      },
    });
    return this.sanitizeUser(user);
  }

  async changePassword(userId: number, dto: ChangePasswordDto) {
    const user = await this.prisma.users.findUnique({ where: { id: BigInt(userId) } });
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    const isCurrentValid = await bcrypt.compare(dto.currentPassword, user.password);
    if (!isCurrentValid) {
      throw new UnauthorizedException('当前密码错误');
    }

    const hashed = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.users.update({
      where: { id: BigInt(userId) },
      data: { password: hashed },
    });

    return { message: '密码修改成功' };
  }

  private generateToken(userId: bigint, username: string, role?: string) {
    const payload = { sub: Number(userId), username, role: role ?? 'user' };
    return this.jwtService.sign(payload);
  }

  private sanitizeUser(user: any) {
    const { password: _, ...sanitized } = user;
    return sanitized;
  }
}
