import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { HealthSimulationsService } from './health-simulations.service';
import { CreateSimulationDto } from './dto/health-simulation.dto';

@ApiTags('健康模拟')
@Controller('health-simulations')
export class HealthSimulationsController {
  constructor(private readonly simulationsService: HealthSimulationsService) {}

  @Post()
  @ApiOperation({ summary: '创建健康模拟' })
  @ApiResponse({ status: 201, description: '模拟创建成功' })
  async create(@Body() dto: CreateSimulationDto) {
    return this.simulationsService.create(1, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取用户模拟记录列表' })
  @ApiQuery({ name: 'limit', required: false, description: '返回数量限制' })
  @ApiQuery({ name: 'offset', required: false, description: '偏移量' })
  @ApiResponse({ status: 200, description: '返回记录列表' })
  async findAll(@Query('limit') limit?: number, @Query('offset') offset?: number) {
    return this.simulationsService.findAllByUser(1, limit || 30, offset || 0);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单条模拟记录' })
  @ApiResponse({ status: 200, description: '返回记录详情' })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.simulationsService.findOne(id, 1);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除模拟记录' })
  @ApiResponse({ status: 200, description: '记录删除成功' })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async delete(@Param('id', ParseIntPipe) id: number) {
    return this.simulationsService.delete(id, 1);
  }
}
