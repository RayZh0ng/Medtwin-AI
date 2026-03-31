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
import { MedicalReportsService } from './medical-reports.service';
import { CreateMedicalReportDto, UpdateMedicalReportDto } from './dto/medical-report.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser, CurrentUserPayload } from '../auth/decorators/current-user.decorator';

@ApiTags('体检报告')
@Controller('medical-reports')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MedicalReportsController {
  constructor(private readonly reportsService: MedicalReportsService) {}

  @Post()
  @ApiOperation({ summary: '创建体检报告记录' })
  @ApiResponse({ status: 201, description: '报告创建成功' })
  async create(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateMedicalReportDto,
  ) {
    return this.reportsService.create(user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取用户体检报告列表' })
  @ApiQuery({ name: 'limit', required: false, description: '返回数量限制' })
  @ApiQuery({ name: 'offset', required: false, description: '偏移量' })
  @ApiResponse({ status: 200, description: '返回报告列表' })
  async findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return this.reportsService.findAllByUser(user.userId, limit || 30, offset || 0);
  }

  @Get('latest-warning')
  @ApiOperation({ summary: '获取最新有风险警告的报告' })
  @ApiResponse({ status: 200, description: '返回报告详情' })
  async getLatestWithWarning(@CurrentUser() user: CurrentUserPayload) {
    return this.reportsService.getLatestReportWithWarnings(user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单条体检报告' })
  @ApiResponse({ status: 200, description: '返回报告详情' })
  @ApiResponse({ status: 404, description: '报告不存在' })
  async findOne(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.reportsService.findOne(id, user.userId);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新体检报告' })
  @ApiResponse({ status: 200, description: '报告更新成功' })
  @ApiResponse({ status: 404, description: '报告不存在' })
  async update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMedicalReportDto,
  ) {
    return this.reportsService.update(id, user.userId, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除体检报告' })
  @ApiResponse({ status: 200, description: '报告删除成功' })
  @ApiResponse({ status: 404, description: '报告不存在' })
  async delete(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.reportsService.delete(id, user.userId);
  }
}
