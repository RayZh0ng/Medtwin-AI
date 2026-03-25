import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { HealthRecordsService } from './health-records.service';
import { CreateHealthRecordDto, UpdateHealthRecordDto } from './dto/health-record.dto';

@ApiTags('健康记录')
@Controller('health-records')
export class HealthRecordsController {
  constructor(private readonly healthRecordsService: HealthRecordsService) {}

  @Post()
  @ApiOperation({ summary: '创建健康记录' })
  @ApiResponse({ status: 201, description: '记录创建成功' })
  async create(@Body() dto: CreateHealthRecordDto) {
    return this.healthRecordsService.create(1, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取用户健康记录列表' })
  @ApiQuery({ name: 'limit', required: false, description: '返回数量限制' })
  @ApiQuery({ name: 'offset', required: false, description: '偏移量' })
  @ApiResponse({ status: 200, description: '返回记录列表' })
  async findAll(@Query('limit') limit?: number, @Query('offset') offset?: number) {
    return this.healthRecordsService.findAllByUser(1, limit || 30, offset || 0);
  }

  @Get('statistics')
  @ApiOperation({ summary: '获取健康统计信息' })
  @ApiQuery({ name: 'startDate', required: false, description: '开始日期' })
  @ApiQuery({ name: 'endDate', required: false, description: '结束日期' })
  @ApiResponse({ status: 200, description: '返回统计数据' })
  async getStatistics(@Query('startDate') startDate?: string, @Query('endDate') endDate?: string) {
    return this.healthRecordsService.getStatistics(
      1,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined
    );
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单条健康记录' })
  @ApiResponse({ status: 200, description: '返回记录详情' })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.healthRecordsService.findOne(id, 1);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新健康记录' })
  @ApiResponse({ status: 200, description: '记录更新成功' })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateHealthRecordDto) {
    return this.healthRecordsService.update(id, 1, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除健康记录' })
  @ApiResponse({ status: 200, description: '记录删除成功' })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async delete(@Param('id', ParseIntPipe) id: number) {
    return this.healthRecordsService.delete(id, 1);
  }
}
