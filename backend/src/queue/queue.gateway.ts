import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { JobResponse, QueueStatsResponse } from '../common/interfaces/job.interface';

@WebSocketGateway({
  namespace: '/queue-events',
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
  },
})
export class QueueGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(QueueGateway.name);
  private connectedClients = 0;

  handleConnection(client: Socket) {
    this.connectedClients++;
    this.logger.log(
      `Client connected: ${client.id} (total: ${this.connectedClients})`,
    );
  }

  handleDisconnect(client: Socket) {
    this.connectedClients--;
    this.logger.log(
      `Client disconnected: ${client.id} (total: ${this.connectedClients})`,
    );
  }

  emitJobCompleted(job: JobResponse) {
    this.server.emit('job:completed', job);
  }

  emitJobFailed(job: JobResponse) {
    this.server.emit('job:failed', job);
  }

  emitJobProgress(jobId: string, queueName: string, progress: number) {
    this.server.emit('job:progress', { jobId, queueName, progress });
  }

  emitQueueStats(stats: QueueStatsResponse[]) {
    this.server.emit('queue:stats', stats);
  }
}
