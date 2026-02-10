import { Module } from '@nestjs/common';
import { QueueController } from './queue.controller';
import { QueueService } from './queue.service';
import {
  EmailProcessor,
  ReportProcessor,
  NotificationProcessor,
} from './queue.processor';
import { QueueGateway } from './queue.gateway';

@Module({
  controllers: [QueueController],
  providers: [
    QueueService,
    QueueGateway,
    EmailProcessor,
    ReportProcessor,
    NotificationProcessor,
  ],
  exports: [QueueService, QueueGateway],
})
export class QueueModule {}
