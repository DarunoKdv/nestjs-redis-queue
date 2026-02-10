'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  RefreshCw,
  Trash2,
  Pause,
  Play,
  BarChart3,
} from 'lucide-react';
import Link from 'next/link';
import JobTable from '@/components/JobTable';
import StatusBadge from '@/components/StatusBadge';
import { Job, JobStatus, QueueMetrics } from '@/lib/types';
import {
  getJobs,
  getQueueMetrics,
  pauseQueue,
  resumeQueue,
  clearQueue,
} from '@/lib/api';

const STATUS_TABS: { label: string; value: JobStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Waiting', value: 'waiting' },
  { label: 'Active', value: 'active' },
  { label: 'Completed', value: 'completed' },
  { label: 'Failed', value: 'failed' },
  { label: 'Delayed', value: 'delayed' },
];

function QueueDetailContent() {
  const searchParams = useSearchParams();
  const queueName = searchParams.get('name') || 'email';

  const [jobs, setJobs] = useState<Job[]>([]);
  const [metrics, setMetrics] = useState<QueueMetrics | null>(null);
  const [activeTab, setActiveTab] = useState<JobStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const status = activeTab === 'all' ? undefined : activeTab;
      const [jobsData, metricsData] = await Promise.all([
        getJobs(queueName, status, 100),
        getQueueMetrics(queueName),
      ]);
      setJobs(jobsData);
      setMetrics(metricsData);
    } catch (err) {
      console.error('Failed to fetch queue data:', err);
    } finally {
      setLoading(false);
    }
  }, [queueName, activeTab]);

  useEffect(() => {
    setLoading(true);
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleTogglePause = async () => {
    if (!metrics) return;
    try {
      if (metrics.paused) {
        await resumeQueue(queueName);
      } else {
        await pauseQueue(queueName);
      }
      fetchData();
    } catch (err) {
      console.error('Failed to toggle queue:', err);
    }
  };

  const handleClear = async () => {
    if (!confirm(`Are you sure you want to clear all jobs in "${queueName}"?`)) return;
    setClearing(true);
    try {
      await clearQueue(queueName);
      fetchData();
    } catch (err) {
      console.error('Failed to clear queue:', err);
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-xl font-bold capitalize text-white">
                {queueName} Queue
              </h1>
              <p className="text-xs text-slate-500">
                Queue detail and job management
              </p>
            </div>
            {metrics?.paused && (
              <span className="rounded-full bg-yellow-900/30 px-3 py-1 text-xs font-medium text-yellow-400">
                Paused
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchData}
              className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
            <button
              onClick={handleTogglePause}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                metrics?.paused
                  ? 'bg-green-600 text-white hover:bg-green-700'
                  : 'border border-yellow-600 text-yellow-400 hover:bg-yellow-900/30'
              }`}
            >
              {metrics?.paused ? (
                <>
                  <Play className="h-4 w-4" /> Resume
                </>
              ) : (
                <>
                  <Pause className="h-4 w-4" /> Pause
                </>
              )}
            </button>
            <button
              onClick={handleClear}
              disabled={clearing}
              className="flex items-center gap-2 rounded-lg border border-red-800 px-3 py-2 text-sm text-red-400 hover:bg-red-900/30 transition-colors disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              Clear
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8 space-y-6">
        {/* Metrics cards */}
        {metrics && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <MetricCard label="Waiting" value={metrics.waiting} color="text-slate-400" />
            <MetricCard label="Active" value={metrics.active} color="text-blue-400" />
            <MetricCard label="Completed" value={metrics.completed} color="text-green-400" />
            <MetricCard label="Failed" value={metrics.failed} color="text-red-400" />
            <MetricCard label="Delayed" value={metrics.delayed} color="text-yellow-400" />
            <MetricCard
              label="Avg Time"
              value={`${(metrics.avgProcessingTime / 1000).toFixed(1)}s`}
              color="text-purple-400"
            />
          </div>
        )}

        {/* Rates row */}
        {metrics && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <BarChart3 className="h-4 w-4" />
                Completion Rate
              </div>
              <p className="mt-1 text-2xl font-bold text-green-400">
                {metrics.completionRate}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <BarChart3 className="h-4 w-4" />
                Failure Rate
              </div>
              <p className="mt-1 text-2xl font-bold text-red-400">
                {metrics.failureRate}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <BarChart3 className="h-4 w-4" />
                Throughput
              </div>
              <p className="mt-1 text-2xl font-bold text-blue-400">
                {metrics.throughputPerMin}/min
              </p>
            </div>
          </div>
        )}

        {/* Status filter tabs */}
        <div className="flex gap-1 rounded-xl border border-slate-700 bg-slate-800 p-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => {
                setActiveTab(tab.value);
                setLoading(true);
              }}
              className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                activeTab === tab.value
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {tab.label}
              {metrics && tab.value !== 'all' && (
                <span className="ml-1.5 text-xs opacity-70">
                  ({metrics[tab.value as keyof QueueMetrics] ?? 0})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Job table */}
        {loading ? (
          <div className="h-64 animate-pulse rounded-xl bg-slate-800" />
        ) : (
          <JobTable
            jobs={jobs}
            queueName={queueName}
            onRefresh={fetchData}
          />
        )}
      </main>
    </div>
  );
}

function MetricCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number | string;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800 p-4 text-center">
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}

export default function QueueDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-900">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
        </div>
      }
    >
      <QueueDetailContent />
    </Suspense>
  );
}
