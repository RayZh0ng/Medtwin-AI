import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { HealthTrendsService } from './health-trends.service';
import { GetHealthTrendDto } from './dto/health-trend.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser, CurrentUserPayload } from '../auth/decorators/current-user.decorator';

@ApiTags('健康趋势预测')
@Controller('health-trends')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class HealthTrendsController {
  constructor(private readonly healthTrendsService: HealthTrendsService) {}

  @Get()
  @ApiOperation({ summary: '获取健康趋势分析（含AI预测）' })
  @ApiQuery({ name: 'startDate', required: false, description: '开始日期 (YYYY-MM-DD)' })
  @ApiQuery({ name: 'endDate', required: false, description: '结束日期 (YYYY-MM-DD)' })
  @ApiQuery({ name: 'predictDays', required: false, description: '预测天数 (7-365)', example: 30 })
  @ApiResponse({ status: 200, description: '返回趋势数据和预测结果' })
  async getTrend(
    @CurrentUser() user: CurrentUserPayload,
    @Query() dto: GetHealthTrendDto,
  ) {
    return this.healthTrendsService.getTrend(user.userId, dto);
  }
}
