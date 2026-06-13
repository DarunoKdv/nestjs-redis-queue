import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QueueGateway } from './queue.gateway';
import { QueueService } from './queue.service';

abstract class BaseProcessor extends WorkerHost {
  protected abstract readonly logger: Logger;
  protected abstract readonly queueGateway: QueueGateway;
  protected abstract readonly queueService: QueueService;
  protected abstract readonly queueName: string;

  async process(job: Job): Promise<any> {
    this.logger.log(
      `Processing job ${job.id} (${job.name}) in queue "${this.queueName}"`,
    );

    const steps = [0, 25, 50, 75, 100];
    const totalDelay = Math.floor(Math.random() * 4000) + 1000; // 1-5s
    const stepDelay = totalDelay / steps.length;

    for (const progress of steps) {
      await this.delay(stepDelay);
      await job.updateProgress(progress);
      this.queueGateway.emitJobProgress(job.id!, this.queueName, progress);
      this.logger.debug(`Job ${job.id}: ${progress}% complete`);
    }

    // ~10% random failure rate for demo purposes
    if (Math.random() < 0.1) {
      throw new Error(
        `Simulated failure for job "${job.name}" (random failure for demo)`,
      );
    }

    const result = {
      processedAt: new Date().toISOString(),
      duration: totalDelay,
      queueName: this.queueName,
      jobName: job.name,
    };

    this.logger.log(`Job ${job.id} completed successfully in ${totalDelay}ms`);
    return result;
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    try {
      const formatted = this.formatJobForEmit(job, 'completed');
      this.queueGateway.emitJobCompleted(formatted);
    } catch (err) {
      this.logger.error(`Error emitting completed event: ${err}`);
    }
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, error: Error) {
    this.logger.error(
      `Job ${job.id} in queue "${this.queueName}" failed: ${error.message}`,
    );
    try {
      const formatted = this.formatJobForEmit(job, 'failed');
      this.queueGateway.emitJobFailed(formatted);
    } catch (err) {
      this.logger.error(`Error emitting failed event: ${err}`);
    }
  }

  // The worker event already tells us the terminal state, so pass it through
  // rather than paying for an extra getState() Redis round trip per event.
  private formatJobForEmit(job: Job, status: string) {
    return {
      id: job.id!,
      name: job.name,
      data: job.data,
      status: status as any,
      progress: typeof job.progress === 'number' ? job.progress : 0,
      attempts: job.attemptsMade,
      maxAttempts: job.opts.attempts || 3,
      priority: job.opts.priority || 5,
      delay: job.opts.delay || 0,
      timestamp: job.timestamp,
      processedOn: job.processedOn || undefined,
      finishedOn: job.finishedOn || undefined,
      failedReason: job.failedReason || undefined,
      returnvalue: job.returnvalue || undefined,
      queueName: this.queueName,
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

@Processor('email')
export class EmailProcessor extends BaseProcessor {
  protected readonly logger = new Logger('EmailProcessor');
  protected readonly queueName = 'email';

  constructor(
    protected readonly queueGateway: QueueGateway,
    protected readonly queueService: QueueService,
  ) {
    super();
  }
}

@Processor('report')
export class ReportProcessor extends BaseProcessor {
  protected readonly logger = new Logger('ReportProcessor');
  protected readonly queueName = 'report';

  constructor(
    protected readonly queueGateway: QueueGateway,
    protected readonly queueService: QueueService,
  ) {
    super();
  }
}

@Processor('notification')
export class NotificationProcessor extends BaseProcessor {
  protected readonly logger = new Logger('NotificationProcessor');
  protected readonly queueName = 'notification';

  constructor(
    protected readonly queueGateway: QueueGateway,
    protected readonly queueService: QueueService,
  ) {
    super();
  }
}
