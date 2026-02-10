import { Injectable, Logger } from '@nestjs/common';
import { QueueService } from '../queue/queue.service';
import {
  DashboardOverviewResponse,
  QueueMetricsResponse,
  ThroughputPointResponse,
  QUEUE_NAMES,
} from '../common/interfaces/job.interface';

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

  // In-memory throughput tracking for demo purposes
  private throughputHistory: ThroughputPointResponse[] = [];
  private lastSnapshotTime = Date.now();

  constructor(private readonly queueService: QueueService) {
    // Generate initial 24h of mock throughput data
    this.initializeThroughputHistory();

    // Record real throughput every minute
    setInterval(() => this.recordThroughputSnapshot(), 60_000);
  }

  async getOverview(): Promise<DashboardOverviewResponse> {
    const queues = await this.queueService.getAllQueuesStats();

    const totalProcessed = queues.reduce((sum, q) => sum + q.completed, 0);
    const totalFailed = queues.reduce((sum, q) => sum + q.failed, 0);
    const activeJobs = queues.reduce((sum, q) => sum + q.active, 0);

    // Calculate throughput (jobs completed in last minute based on history)
    const recent = this.throughputHistory.slice(-1)[0];
    const throughputPerMin = recent ? recent.completed : 0;

    return {
      totalProcessed,
      totalFailed,
      activeJobs,
      throughputPerMin,
      queues,
    };
  }

  async getQueueMetrics(name: string): Promise<QueueMetricsResponse> {
    const stats = await this.queueService.getQueueStats(name);

    const total = stats.completed + stats.failed;
    const completionRate =
      total > 0 ? Math.round((stats.completed / total) * 100) : 0;
    const failureRate =
      total > 0 ? Math.round((stats.failed / total) * 100) : 0;

    // Simulated avg processing time (2-4s for demo)
    const avgProcessingTime = Math.round(Math.random() * 2000 + 2000);

    // Simulated per-queue throughput
    const throughputPerMin = Math.round(Math.random() * 20 + 5);

    return {
      ...stats,
      avgProcessingTime,
      completionRate,
      failureRate,
      throughputPerMin,
    };
  }

  async getThroughputHistory(): Promise<ThroughputPointResponse[]> {
    return this.throughputHistory;
  }

  private initializeThroughputHistory() {
    const now = Date.now();
    const points: ThroughputPointResponse[] = [];

    // Generate 24 hours of mock data (one point per 10 minutes = 144 points)
    for (let i = 143; i >= 0; i--) {
      const timestamp = new Date(now - i * 10 * 60 * 1000);
      const hour = timestamp.getHours();

      // Simulate higher traffic during business hours
      const baseLoad = hour >= 9 && hour <= 17 ? 30 : 10;
      const variance = Math.floor(Math.random() * 15);

      points.push({
        timestamp: timestamp.toISOString(),
        completed: baseLoad + variance,
        failed: Math.floor(Math.random() * 3),
      });
    }

    this.throughputHistory = points;
  }

  private async recordThroughputSnapshot() {
    try {
      const queues = await this.queueService.getAllQueuesStats();
      const completed = queues.reduce((sum, q) => sum + q.completed, 0);
      const failed = queues.reduce((sum, q) => sum + q.failed, 0);

      this.throughputHistory.push({
        timestamp: new Date().toISOString(),
        completed: Math.max(0, completed),
        failed: Math.max(0, failed),
      });

      // Keep only last 24 hours (144 x 10-minute intervals)
      if (this.throughputHistory.length > 144) {
        this.throughputHistory = this.throughputHistory.slice(-144);
      }
    } catch (err) {
      this.logger.error(`Failed to record throughput: ${err}`);
    }
  }
}
