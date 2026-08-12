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
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser, CurrentUserPayload } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SymptomAnalysisDetailResponseDto } from './dto/symptom-analysis-detail.dto';
import { CreateSymptomAnalysisDto, UpdateSymptomAnalysisDto } from './dto/symptom-analysis.dto';
import { SymptomAnalysisService } from './symptom-analysis.service';

@ApiTags('AI症状分析')
@Controller('symptom-analysis')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SymptomAnalysisController {
  constructor(private readonly symptomAnalysisService: SymptomAnalysisService) {}

  @Post()
  @ApiOperation({ summary: '提交症状分析（AI自动分析）' })
  @ApiResponse({ status: 201, description: '分析创建成功，AI将自动分析症状' })
  async create(@CurrentUser() user: CurrentUserPayload, @Body() dto: CreateSymptomAnalysisDto) {
    return this.symptomAnalysisService.create(user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取用户症状分析列表' })
  @ApiQuery({ name: 'limit', required: false, description: '返回数量限制' })
  @ApiQuery({ name: 'offset', required: false, description: '偏移量' })
  @ApiResponse({ status: 200, description: '返回分析列表' })
  async findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Query('limit', new DefaultValuePipe(30), ParseIntPipe) limit: number,
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset: number
  ) {
    return this.symptomAnalysisService.findAllByUser(user.userId, limit, offset);
  }

  @Get('risk/:level')
  @ApiOperation({ summary: '按风险等级筛选症状分析' })
  @ApiResponse({ status: 200, description: '返回指定风险等级的分析' })
  async findByRiskLevel(@CurrentUser() user: CurrentUserPayload, @Param('level') level: string) {
    return this.symptomAnalysisService.findByRiskLevel(user.userId, level);
  }

  @Get('detail/:id')
  @ApiOperation({ summary: '获取症状分析结构化详情（症状 + 分析结果）' })
  @ApiOkResponse({ type: SymptomAnalysisDetailResponseDto, description: '结构化详情' })
  @ApiResponse({ status: 404, description: '分析不存在' })
  async findDetail(@CurrentUser() user: CurrentUserPayload, @Param('id', ParseIntPipe) id: number) {
    return this.symptomAnalysisService.findDetail(id, user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单条症状分析' })
  @ApiResponse({ status: 200, description: '返回分析详情' })
  @ApiResponse({ status: 404, description: '分析不存在' })
  async findOne(@CurrentUser() user: CurrentUserPayload, @Param('id', ParseIntPipe) id: number) {
    return this.symptomAnalysisService.findOne(id, user.userId);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新症状分析' })
  @ApiResponse({ status: 200, description: '分析更新成功' })
  @ApiResponse({ status: 404, description: '分析不存在' })
  async update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSymptomAnalysisDto
  ) {
    return this.symptomAnalysisService.update(id, user.userId, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除症状分析' })
  @ApiResponse({ status: 200, description: '分析删除成功' })
  @ApiResponse({ status: 404, description: '分析不存在' })
  async delete(@CurrentUser() user: CurrentUserPayload, @Param('id', ParseIntPipe) id: number) {
    return this.symptomAnalysisService.delete(id, user.userId);
  }
}
