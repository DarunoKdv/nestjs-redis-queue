import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Query,
  HttpCode,
  HttpStatus,
  UseInterceptors,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import { QueueService } from './queue.service';
import { CreateJobDto } from './dto/create-job.dto';
import { JobQueryDto } from './dto/job-query.dto';
import { TransformInterceptor } from '../common/interceptors/transform.interceptor';

@ApiTags('queues')
@Controller('queues')
@UseInterceptors(TransformInterceptor)
export class QueueController {
  constructor(private readonly queueService: QueueService) {}

  @Get()
  @ApiOperation({ summary: 'List all queues with their stats' })
  async getAllQueues() {
    return this.queueService.getAllQueuesStats();
  }

  @Post(':name/jobs')
  @ApiOperation({ summary: 'Add a new job to a queue' })
  @ApiParam({
    name: 'name',
    description: 'Queue name',
    enum: ['email', 'report', 'notification'],
  })
  async addJob(@Param('name') name: string, @Body() dto: CreateJobDto) {
    return this.queueService.addJob(name, dto);
  }

  @Get(':name/jobs')
  @ApiOperation({ summary: 'List jobs in a queue with optional status filter' })
  @ApiParam({
    name: 'name',
    description: 'Queue name',
    enum: ['email', 'report', 'notification'],
  })
  async getJobs(
    @Param('name') name: string,
    @Query() query: JobQueryDto,
  ) {
    return this.queueService.getJobs(name, query.status, query.limit);
  }

  @Get(':name/jobs/:id')
  @ApiOperation({ summary: 'Get a specific job by ID' })
  @ApiParam({ name: 'name', description: 'Queue name' })
  @ApiParam({ name: 'id', description: 'Job ID' })
  async getJob(@Param('name') name: string, @Param('id') id: string) {
    return this.queueService.getJob(name, id);
  }

  @Delete(':name/jobs/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove a specific job' })
  @ApiParam({ name: 'name', description: 'Queue name' })
  @ApiParam({ name: 'id', description: 'Job ID' })
  async removeJob(@Param('name') name: string, @Param('id') id: string) {
    return this.queueService.removeJob(name, id);
  }

  @Post(':name/jobs/:id/retry')
  @ApiOperation({ summary: 'Retry a failed job' })
  @ApiParam({ name: 'name', description: 'Queue name' })
  @ApiParam({ name: 'id', description: 'Job ID' })
  async retryJob(@Param('name') name: string, @Param('id') id: string) {
    return this.queueService.retryJob(name, id);
  }

  @Post(':name/pause')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Pause a queue' })
  @ApiParam({ name: 'name', description: 'Queue name' })
  async pauseQueue(@Param('name') name: string) {
    await this.queueService.pauseQueue(name);
    return { message: `Queue "${name}" paused` };
  }

  @Post(':name/resume')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resume a paused queue' })
  @ApiParam({ name: 'name', description: 'Queue name' })
  async resumeQueue(@Param('name') name: string) {
    await this.queueService.resumeQueue(name);
    return { message: `Queue "${name}" resumed` };
  }

  @Delete(':name')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Clear all jobs in a queue' })
  @ApiParam({ name: 'name', description: 'Queue name' })
  async obliterateQueue(@Param('name') name: string) {
    return this.queueService.obliterateQueue(name);
  }
}
