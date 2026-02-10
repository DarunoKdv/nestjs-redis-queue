import {
  Controller,
  Get,
  Param,
  UseInterceptors,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { TransformInterceptor } from '../common/interceptors/transform.interceptor';

@ApiTags('dashboard')
@Controller('dashboard')
@UseInterceptors(TransformInterceptor)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Get aggregated dashboard overview' })
  async getOverview() {
    return this.dashboardService.getOverview();
  }

  @Get('queues/:name/metrics')
  @ApiOperation({ summary: 'Get detailed metrics for a specific queue' })
  @ApiParam({
    name: 'name',
    description: 'Queue name',
    enum: ['email', 'report', 'notification'],
  })
  async getQueueMetrics(@Param('name') name: string) {
    return this.dashboardService.getQueueMetrics(name);
  }

  @Get('throughput')
  @ApiOperation({ summary: 'Get 24-hour throughput history' })
  async getThroughput() {
    return this.dashboardService.getThroughputHistory();
  }
}
