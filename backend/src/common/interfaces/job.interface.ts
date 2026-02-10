export interface JobResponse {
  id: string;
  name: string;
  data: Record<string, any>;
  status: JobStatus;
  progress: number;
  attempts: number;
  maxAttempts: number;
  priority: number;
  delay: number;
  timestamp: number;
  processedOn?: number;
  finishedOn?: number;
  failedReason?: string;
  returnvalue?: any;
  queueName: string;
}

export type JobStatus =
  | 'waiting'
  | 'active'
  | 'completed'
  | 'failed'
  | 'delayed';

export interface QueueStatsResponse {
  name: string;
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  paused: boolean;
}

export interface DashboardOverviewResponse {
  totalProcessed: number;
  totalFailed: number;
  activeJobs: number;
  throughputPerMin: number;
  queues: QueueStatsResponse[];
}

export interface ThroughputPointResponse {
  timestamp: string;
  completed: number;
  failed: number;
}

export interface QueueMetricsResponse {
  name: string;
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  paused: boolean;
  avgProcessingTime: number;
  completionRate: number;
  failureRate: number;
  throughputPerMin: number;
}

export const QUEUE_NAMES = ['email', 'report', 'notification'] as const;
export type QueueName = (typeof QUEUE_NAMES)[number];
