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
import { DiseasePredictionsService } from './disease-predictions.service';
import { CreatePredictionDto, UpdatePredictionDto } from './dto/disease-prediction.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser, CurrentUserPayload } from '../auth/decorators/current-user.decorator';

@ApiTags('疾病风险预测')
@Controller('disease-predictions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DiseasePredictionsController {
  constructor(private readonly predictionsService: DiseasePredictionsService) {}

  @Post()
  @ApiOperation({ summary: '创建疾病风险预测（AI自动预测）' })
  @ApiResponse({ status: 201, description: '预测创建成功，AI将自动分析风险' })
  async create(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreatePredictionDto,
  ) {
    return this.predictionsService.create(user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取用户疾病预测列表' })
  @ApiQuery({ name: 'limit', required: false, description: '返回数量限制' })
  @ApiQuery({ name: 'offset', required: false, description: '偏移量' })
  @ApiResponse({ status: 200, description: '返回预测列表' })
  async findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return this.predictionsService.findAllByUser(user.userId, limit || 30, offset || 0);
  }

  @Get('latest')
  @ApiOperation({ summary: '获取最新疾病预测' })
  @ApiResponse({ status: 200, description: '返回最新预测详情' })
  @ApiResponse({ status: 404, description: '暂无预测记录' })
  async findLatest(@CurrentUser() user: CurrentUserPayload) {
    return this.predictionsService.findLatest(user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单条疾病预测' })
  @ApiResponse({ status: 200, description: '返回预测详情' })
  @ApiResponse({ status: 404, description: '预测不存在' })
  async findOne(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.predictionsService.findOne(id, user.userId);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新疾病预测' })
  @ApiResponse({ status: 200, description: '预测更新成功' })
  @ApiResponse({ status: 404, description: '预测不存在' })
  async update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePredictionDto,
  ) {
    return this.predictionsService.update(id, user.userId, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除疾病预测' })
  @ApiResponse({ status: 200, description: '预测删除成功' })
  @ApiResponse({ status: 404, description: '预测不存在' })
  async delete(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.predictionsService.delete(id, user.userId);
  }
}
