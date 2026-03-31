import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { HealthSimulationsService } from './health-simulations.service';
import { CreateSimulationDto } from './dto/health-simulation.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser, CurrentUserPayload } from '../auth/decorators/current-user.decorator';

@ApiTags('健康干预模拟')
@Controller('health-simulations')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class HealthSimulationsController {
  constructor(private readonly simulationsService: HealthSimulationsService) {}

  @Post()
  @ApiOperation({ summary: '创建健康干预模拟（AI智能预测）' })
  @ApiResponse({ status: 201, description: '模拟创建成功，AI将预测干预效果' })
  async create(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateSimulationDto,
  ) {
    return this.simulationsService.create(user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取用户模拟记录列表' })
  @ApiQuery({ name: 'limit', required: false, description: '返回数量限制' })
  @ApiQuery({ name: 'offset', required: false, description: '偏移量' })
  @ApiResponse({ status: 200, description: '返回记录列表' })
  async findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return this.simulationsService.findAllByUser(user.userId, limit || 30, offset || 0);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单条模拟记录' })
  @ApiResponse({ status: 200, description: '返回记录详情' })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async findOne(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.simulationsService.findOne(id, user.userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除模拟记录' })
  @ApiResponse({ status: 200, description: '记录删除成功' })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async delete(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.simulationsService.delete(id, user.userId);
  }
}
