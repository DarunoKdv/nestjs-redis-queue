import axios from 'axios';
import {
  ApiResponse,
  QueueStats,
  Job,
  DashboardOverview,
  ThroughputPoint,
  QueueMetrics,
  CreateJobPayload,
  JobStatus,
} from './types';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Queue endpoints
export async function getAllQueues(): Promise<QueueStats[]> {
  const { data } = await api.get<ApiResponse<QueueStats[]>>('/queues');
  return data.data;
}

export async function addJob(
  queueName: string,
  payload: CreateJobPayload,
): Promise<Job> {
  const { data } = await api.post<ApiResponse<Job>>(
    `/queues/${queueName}/jobs`,
    payload,
  );
  return data.data;
}

export async function getJobs(
  queueName: string,
  status?: JobStatus,
  limit: number = 50,
): Promise<Job[]> {
  const params: Record<string, string | number> = { limit };
  if (status) params.status = status;

  const { data } = await api.get<ApiResponse<Job[]>>(
    `/queues/${queueName}/jobs`,
    { params },
  );
  return data.data;
}

export async function getJob(
  queueName: string,
  jobId: string,
): Promise<Job> {
  const { data } = await api.get<ApiResponse<Job>>(
    `/queues/${queueName}/jobs/${jobId}`,
  );
  return data.data;
}

export async function removeJob(
  queueName: string,
  jobId: string,
): Promise<void> {
  await api.delete(`/queues/${queueName}/jobs/${jobId}`);
}

export async function retryJob(
  queueName: string,
  jobId: string,
): Promise<Job> {
  const { data } = await api.post<ApiResponse<Job>>(
    `/queues/${queueName}/jobs/${jobId}/retry`,
  );
  return data.data;
}

export async function pauseQueue(queueName: string): Promise<void> {
  await api.post(`/queues/${queueName}/pause`);
}

export async function resumeQueue(queueName: string): Promise<void> {
  await api.post(`/queues/${queueName}/resume`);
}

export async function clearQueue(queueName: string): Promise<void> {
  await api.delete(`/queues/${queueName}`);
}

// Dashboard endpoints
export async function getDashboardOverview(): Promise<DashboardOverview> {
  const { data } = await api.get<ApiResponse<DashboardOverview>>(
    '/dashboard/overview',
  );
  return data.data;
}

export async function getQueueMetrics(
  queueName: string,
): Promise<QueueMetrics> {
  const { data } = await api.get<ApiResponse<QueueMetrics>>(
    `/dashboard/queues/${queueName}/metrics`,
  );
  return data.data;
}

export async function getThroughputHistory(): Promise<ThroughputPoint[]> {
  const { data } = await api.get<ApiResponse<ThroughputPoint[]>>(
    '/dashboard/throughput',
  );
  return data.data;
}

export default api;
