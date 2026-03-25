import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { MedicalReportsService } from './medical-reports.service';
import { CreateMedicalReportDto, UpdateMedicalReportDto } from './dto/medical-report.dto';

@ApiTags('体检报告')
@Controller('medical-reports')
export class MedicalReportsController {
  constructor(private readonly reportsService: MedicalReportsService) {}

  @Post()
  @ApiOperation({ summary: '创建体检报告记录' })
  @ApiResponse({ status: 201, description: '报告创建成功' })
  async create(@Body() dto: CreateMedicalReportDto) {
    return this.reportsService.create(1, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取用户体检报告列表' })
  @ApiQuery({ name: 'limit', required: false, description: '返回数量限制' })
  @ApiQuery({ name: 'offset', required: false, description: '偏移量' })
  @ApiResponse({ status: 200, description: '返回报告列表' })
  async findAll(@Query('limit') limit?: number, @Query('offset') offset?: number) {
    return this.reportsService.findAllByUser(1, limit || 30, offset || 0);
  }

  @Get('latest-warning')
  @ApiOperation({ summary: '获取最新有风险警告的报告' })
  @ApiResponse({ status: 200, description: '返回报告详情' })
  async getLatestWithWarning() {
    return this.reportsService.getLatestReportWithWarnings(1);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单条体检报告' })
  @ApiResponse({ status: 200, description: '返回报告详情' })
  @ApiResponse({ status: 404, description: '报告不存在' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.reportsService.findOne(id, 1);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新体检报告' })
  @ApiResponse({ status: 200, description: '报告更新成功' })
  @ApiResponse({ status: 404, description: '报告不存在' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMedicalReportDto
  ) {
    return this.reportsService.update(id, 1, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除体检报告' })
  @ApiResponse({ status: 200, description: '报告删除成功' })
  @ApiResponse({ status: 404, description: '报告不存在' })
  async delete(@Param('id', ParseIntPipe) id: number) {
    return this.reportsService.delete(id, 1);
  }
}
