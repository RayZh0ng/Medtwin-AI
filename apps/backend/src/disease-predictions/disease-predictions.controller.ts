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
import { DiseasePredictionsService } from './disease-predictions.service';
import { CreatePredictionDto, UpdatePredictionDto } from './dto/disease-prediction.dto';

@ApiTags('疾病预测')
@Controller('disease-predictions')
export class DiseasePredictionsController {
  constructor(private readonly predictionsService: DiseasePredictionsService) {}

  @Post()
  @ApiOperation({ summary: '创建疾病预测记录' })
  @ApiResponse({ status: 201, description: '预测创建成功' })
  async create(@Body() dto: CreatePredictionDto) {
    return this.predictionsService.create(1, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取用户疾病预测列表' })
  @ApiQuery({ name: 'limit', required: false, description: '返回数量限制' })
  @ApiQuery({ name: 'offset', required: false, description: '偏移量' })
  @ApiResponse({ status: 200, description: '返回预测列表' })
  async findAll(@Query('limit') limit?: number, @Query('offset') offset?: number) {
    return this.predictionsService.findAllByUser(1, limit || 30, offset || 0);
  }

  @Get('latest')
  @ApiOperation({ summary: '获取最新疾病预测' })
  @ApiResponse({ status: 200, description: '返回最新预测详情' })
  @ApiResponse({ status: 404, description: '暂无预测记录' })
  async findLatest() {
    return this.predictionsService.findLatest(1);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单条疾病预测' })
  @ApiResponse({ status: 200, description: '返回预测详情' })
  @ApiResponse({ status: 404, description: '预测不存在' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.predictionsService.findOne(id, 1);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新疾病预测' })
  @ApiResponse({ status: 200, description: '预测更新成功' })
  @ApiResponse({ status: 404, description: '预测不存在' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePredictionDto
  ) {
    return this.predictionsService.update(id, 1, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除疾病预测' })
  @ApiResponse({ status: 200, description: '预测删除成功' })
  @ApiResponse({ status: 404, description: '预测不存在' })
  async delete(@Param('id', ParseIntPipe) id: number) {
    return this.predictionsService.delete(id, 1);
  }
}
