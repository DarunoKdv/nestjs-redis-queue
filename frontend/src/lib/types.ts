export interface QueueStats {
  name: string;
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  paused: boolean;
}

export interface Job {
  id: string;
  name: string;
  data: Record<string, any>;
  status: 'waiting' | 'active' | 'completed' | 'failed' | 'delayed';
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
  queueName?: string;
}

export interface DashboardOverview {
  totalProcessed: number;
  totalFailed: number;
  activeJobs: number;
  throughputPerMin: number;
  queues: QueueStats[];
}

export interface ThroughputPoint {
  timestamp: string;
  completed: number;
  failed: number;
}

export interface QueueMetrics extends QueueStats {
  avgProcessingTime: number;
  completionRate: number;
  failureRate: number;
  throughputPerMin: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

export interface CreateJobPayload {
  name: string;
  data?: Record<string, any>;
  priority?: number;
  delay?: number;
  attempts?: number;
  backoffType?: 'fixed' | 'exponential';
  backoffDelay?: number;
}

export type JobStatus = 'waiting' | 'active' | 'completed' | 'failed' | 'delayed';
