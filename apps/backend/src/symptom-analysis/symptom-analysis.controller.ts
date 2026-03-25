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
import { SymptomAnalysisService } from './symptom-analysis.service';
import { CreateSymptomAnalysisDto, UpdateSymptomAnalysisDto } from './dto/symptom-analysis.dto';

@ApiTags('症状分析')
@Controller('symptom-analysis')
export class SymptomAnalysisController {
  constructor(private readonly analysisService: SymptomAnalysisService) {}

  @Post()
  @ApiOperation({ summary: '创建症状分析记录' })
  @ApiResponse({ status: 201, description: '分析创建成功' })
  async create(@Body() dto: CreateSymptomAnalysisDto) {
    return this.analysisService.create(1, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取用户症状分析列表' })
  @ApiQuery({ name: 'limit', required: false, description: '返回数量限制' })
  @ApiQuery({ name: 'offset', required: false, description: '偏移量' })
  @ApiResponse({ status: 200, description: '返回分析列表' })
  async findAll(@Query('limit') limit?: number, @Query('offset') offset?: number) {
    return this.analysisService.findAllByUser(1, limit || 30, offset || 0);
  }

  @Get('risk/:level')
  @ApiOperation({ summary: '按风险等级筛选症状分析' })
  @ApiResponse({ status: 200, description: '返回分析列表' })
  async findByRiskLevel(@Param('level') level: string) {
    return this.analysisService.findByRiskLevel(1, level);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单条症状分析' })
  @ApiResponse({ status: 200, description: '返回分析详情' })
  @ApiResponse({ status: 404, description: '分析不存在' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.analysisService.findOne(id, 1);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新症状分析' })
  @ApiResponse({ status: 200, description: '分析更新成功' })
  @ApiResponse({ status: 404, description: '分析不存在' })
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSymptomAnalysisDto) {
    return this.analysisService.update(id, 1, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除症状分析' })
  @ApiResponse({ status: 200, description: '分析删除成功' })
  @ApiResponse({ status: 404, description: '分析不存在' })
  async delete(@Param('id', ParseIntPipe) id: number) {
    return this.analysisService.delete(id, 1);
  }
}
