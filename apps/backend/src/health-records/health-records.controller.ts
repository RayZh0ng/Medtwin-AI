import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CurrentUser, CurrentUserPayload } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateHealthRecordDto, UpdateHealthRecordDto } from './dto/health-record.dto';
import { HealthRecordsService } from './health-records.service';

@ApiTags('健康记录')
@Controller('health-records')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class HealthRecordsController {
  constructor(private readonly healthRecordsService: HealthRecordsService) {}

  @Post()
  @ApiOperation({ summary: '创建健康记录' })
  @ApiResponse({ status: 201, description: '记录创建成功' })
  async create(@CurrentUser() user: CurrentUserPayload, @Body() dto: CreateHealthRecordDto) {
    return this.healthRecordsService.create(user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取用户健康记录列表' })
  @ApiQuery({ name: 'limit', required: false, description: '返回数量限制' })
  @ApiQuery({ name: 'offset', required: false, description: '偏移量' })
  @ApiResponse({ status: 200, description: '返回记录列表' })
  async findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Query('limit', new DefaultValuePipe(30), ParseIntPipe) limit: number,
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset: number
  ) {
    return this.healthRecordsService.findAllByUser(user.userId, limit, offset);
  }

  @Get('statistics')
  @ApiOperation({ summary: '获取健康统计信息' })
  @ApiQuery({ name: 'startDate', required: false, description: '开始日期' })
  @ApiQuery({ name: 'endDate', required: false, description: '结束日期' })
  @ApiResponse({ status: 200, description: '返回统计数据' })
  async getStatistics(
    @CurrentUser() user: CurrentUserPayload,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    return this.healthRecordsService.getStatistics(
      user.userId,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined
    );
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单条健康记录' })
  @ApiResponse({ status: 200, description: '返回记录详情' })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async findOne(@CurrentUser() user: CurrentUserPayload, @Param('id', ParseIntPipe) id: number) {
    return this.healthRecordsService.findOne(id, user.userId);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新健康记录' })
  @ApiResponse({ status: 200, description: '记录更新成功' })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateHealthRecordDto
  ) {
    return this.healthRecordsService.update(id, user.userId, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除健康记录' })
  @ApiResponse({ status: 200, description: '记录删除成功' })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async delete(@CurrentUser() user: CurrentUserPayload, @Param('id', ParseIntPipe) id: number) {
    return this.healthRecordsService.delete(id, user.userId);
  }
}
