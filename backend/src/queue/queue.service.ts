import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue, Job } from 'bullmq';
import { CreateJobDto } from './dto/create-job.dto';
import {
  JobResponse,
  JobStatus,
  QueueStatsResponse,
  QUEUE_NAMES,
} from '../common/interfaces/job.interface';

@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);
  private readonly queues: Map<string, Queue>;

  constructor(
    @InjectQueue('email') private readonly emailQueue: Queue,
    @InjectQueue('report') private readonly reportQueue: Queue,
    @InjectQueue('notification') private readonly notificationQueue: Queue,
  ) {
    this.queues = new Map<string, Queue>([
      ['email', this.emailQueue],
      ['report', this.reportQueue],
      ['notification', this.notificationQueue],
    ]);
  }

  private getQueue(name: string): Queue {
    const queue = this.queues.get(name);
    if (!queue) {
      throw new NotFoundException(
        `Queue "${name}" not found. Available queues: ${QUEUE_NAMES.join(', ')}`,
      );
    }
    return queue;
  }

  async addJob(
    queueName: string,
    dto: CreateJobDto,
  ): Promise<JobResponse> {
    const queue = this.getQueue(queueName);

    const jobOptions: any = {
      priority: dto.priority || 5,
      delay: dto.delay || 0,
      attempts: dto.attempts || 3,
      removeOnComplete: { count: 1000 },
      removeOnFail: { count: 500 },
    };

    if (dto.backoffType) {
      jobOptions.backoff = {
        type: dto.backoffType,
        delay: dto.backoffDelay || 1000,
      };
    }

    const job = await queue.add(dto.name, dto.data || {}, jobOptions);
    this.logger.log(
      `Job ${job.id} added to queue "${queueName}" with name "${dto.name}"`,
    );

    return this.formatJob(job, queueName);
  }

  async getJobs(
    queueName: string,
    status?: JobStatus,
    limit: number = 50,
  ): Promise<JobResponse[]> {
    const queue = this.getQueue(queueName);

    const statuses: JobStatus[] = status
      ? [status]
      : ['waiting', 'active', 'completed', 'failed', 'delayed'];

    const jobs = await queue.getJobs(statuses, 0, limit - 1);

    const formatted = await Promise.all(
      jobs.map((job) => this.formatJob(job, queueName)),
    );

    return formatted.sort((a, b) => b.timestamp - a.timestamp);
  }

  async getJob(queueName: string, jobId: string): Promise<JobResponse> {
    const queue = this.getQueue(queueName);
    const job = await queue.getJob(jobId);

    if (!job) {
      throw new NotFoundException(
        `Job "${jobId}" not found in queue "${queueName}"`,
      );
    }

    return this.formatJob(job, queueName);
  }

  async removeJob(queueName: string, jobId: string): Promise<void> {
    const queue = this.getQueue(queueName);
    const job = await queue.getJob(jobId);

    if (!job) {
      throw new NotFoundException(
        `Job "${jobId}" not found in queue "${queueName}"`,
      );
    }

    await job.remove();
    this.logger.log(`Job ${jobId} removed from queue "${queueName}"`);
  }

  async retryJob(queueName: string, jobId: string): Promise<JobResponse> {
    const queue = this.getQueue(queueName);
    const job = await queue.getJob(jobId);

    if (!job) {
      throw new NotFoundException(
        `Job "${jobId}" not found in queue "${queueName}"`,
      );
    }

    const state = await job.getState();
    if (state !== 'failed') {
      throw new NotFoundException(
        `Job "${jobId}" is not in failed state (current: ${state})`,
      );
    }

    await job.retry();
    this.logger.log(`Job ${jobId} retried in queue "${queueName}"`);

    return this.formatJob(job, queueName);
  }

  async pauseQueue(queueName: string): Promise<void> {
    const queue = this.getQueue(queueName);
    await queue.pause();
    this.logger.log(`Queue "${queueName}" paused`);
  }

  async resumeQueue(queueName: string): Promise<void> {
    const queue = this.getQueue(queueName);
    await queue.resume();
    this.logger.log(`Queue "${queueName}" resumed`);
  }

  async getQueueStats(queueName: string): Promise<QueueStatsResponse> {
    const queue = this.getQueue(queueName);
    const [waiting, active, completed, failed, delayed, isPaused] =
      await Promise.all([
        queue.getWaitingCount(),
        queue.getActiveCount(),
        queue.getCompletedCount(),
        queue.getFailedCount(),
        queue.getDelayedCount(),
        queue.isPaused(),
      ]);

    return {
      name: queueName,
      waiting,
      active,
      completed,
      failed,
      delayed,
      paused: isPaused,
    };
  }

  async getAllQueuesStats(): Promise<QueueStatsResponse[]> {
    const stats = await Promise.all(
      QUEUE_NAMES.map((name) => this.getQueueStats(name)),
    );
    return stats;
  }

  async obliterateQueue(queueName: string): Promise<void> {
    const queue = this.getQueue(queueName);
    await queue.obliterate({ force: true });
    this.logger.log(`Queue "${queueName}" obliterated`);
  }

  private async formatJob(job: Job, queueName: string): Promise<JobResponse> {
    const state = await job.getState();

    return {
      id: job.id!,
      name: job.name,
      data: job.data,
      status: state as JobStatus,
      progress:
        typeof job.progress === 'number' ? job.progress : 0,
      attempts: job.attemptsMade,
      maxAttempts: job.opts.attempts || 3,
      priority: job.opts.priority || 5,
      delay: job.opts.delay || 0,
      timestamp: job.timestamp,
      processedOn: job.processedOn || undefined,
      finishedOn: job.finishedOn || undefined,
      failedReason: job.failedReason || undefined,
      returnvalue: job.returnvalue || undefined,
      queueName,
    };
  }
}
