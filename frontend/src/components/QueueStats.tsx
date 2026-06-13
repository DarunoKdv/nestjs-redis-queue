'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  Activity,
  CheckCircle,
  XCircle,
  Zap,
  Pause,
  Play,
  Mail,
  FileText,
  Bell,
} from 'lucide-react';
import { DashboardOverview, QueueStats as QueueStatsType } from '@/lib/types';
import { getDashboardOverview, pauseQueue, resumeQueue } from '@/lib/api';

const queueIcons: Record<string, React.ReactNode> = {
  email: <Mail className="h-5 w-5" />,
  report: <FileText className="h-5 w-5" />,
  notification: <Bell className="h-5 w-5" />,
};

export default function QueueStats() {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchOverview = useCallback(async () => {
    try {
      const data = await getDashboardOverview();
      setOverview(data);
    } catch (err) {
      console.error('Failed to fetch overview:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Coalesce bursts of job events into a single refetch. Without this, a high
  // job throughput would trigger one HTTP overview request per completed/failed
  // event, hammering the backend.
  const scheduleRefresh = useCallback(() => {
    if (refreshTimer.current) return;
    refreshTimer.current = setTimeout(() => {
      refreshTimer.current = null;
      fetchOverview();
    }, 2000);
  }, [fetchOverview]);

  useEffect(() => {
    fetchOverview();

    const socket: Socket = io('http://localhost:3001/queue-events', {
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('queue:stats', (stats: QueueStatsType[]) => {
      setOverview((prev) => (prev ? { ...prev, queues: stats } : prev));
    });

    socket.on('job:completed', scheduleRefresh);
    socket.on('job:failed', scheduleRefresh);

    const interval = setInterval(fetchOverview, 10000);

    return () => {
      socket.disconnect();
      clearInterval(interval);
      if (refreshTimer.current) {
        clearTimeout(refreshTimer.current);
        refreshTimer.current = null;
      }
    };
  }, [fetchOverview, scheduleRefresh]);

  const handleTogglePause = async (queue: QueueStatsType) => {
    try {
      if (queue.paused) {
        await resumeQueue(queue.name);
      } else {
        await pauseQueue(queue.name);
      }
      await fetchOverview();
    } catch (err) {
      console.error('Failed to toggle queue:', err);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl bg-slate-800"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Connection indicator */}
      <div className="flex items-center gap-2 text-sm">
        <span
          className={`h-2 w-2 rounded-full ${
            connected ? 'bg-green-500' : 'bg-red-500'
          }`}
        />
        <span className="text-slate-400">
          {connected ? 'Connected to queue engine' : 'Disconnected'}
        </span>
      </div>

      {/* Summary stats row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Processed"
          value={overview?.totalProcessed ?? 0}
          icon={<CheckCircle className="h-5 w-5 text-green-500" />}
          color="green"
        />
        <StatCard
          title="Active Jobs"
          value={overview?.activeJobs ?? 0}
          icon={<Activity className="h-5 w-5 text-blue-500" />}
          color="blue"
        />
        <StatCard
          title="Failed Jobs"
          value={overview?.totalFailed ?? 0}
          icon={<XCircle className="h-5 w-5 text-red-500" />}
          color="red"
        />
        <StatCard
          title="Throughput/min"
          value={overview?.throughputPerMin ?? 0}
          icon={<Zap className="h-5 w-5 text-yellow-500" />}
          color="yellow"
        />
      </div>

      {/* Queue cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {overview?.queues.map((queue) => (
          <div
            key={queue.name}
            className="rounded-xl border border-slate-700 bg-slate-800 p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-slate-400">
                  {queueIcons[queue.name] || <Activity className="h-5 w-5" />}
                </span>
                <h3 className="text-lg font-semibold capitalize text-white">
                  {queue.name}
                </h3>
              </div>
              <button
                onClick={() => handleTogglePause(queue)}
                className={`rounded-lg p-2 transition-colors ${
                  queue.paused
                    ? 'bg-green-900/30 text-green-400 hover:bg-green-900/50'
                    : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                }`}
                title={queue.paused ? 'Resume' : 'Pause'}
              >
                {queue.paused ? (
                  <Play className="h-4 w-4" />
                ) : (
                  <Pause className="h-4 w-4" />
                )}
              </button>
            </div>
            {queue.paused && (
              <div className="mb-3 rounded-lg bg-yellow-900/20 px-3 py-1.5 text-xs font-medium text-yellow-400">
                Queue paused
              </div>
            )}
            <div className="grid grid-cols-5 gap-2 text-center">
              <QueueCount label="Wait" value={queue.waiting} color="text-slate-400" />
              <QueueCount label="Active" value={queue.active} color="text-blue-400" />
              <QueueCount label="Done" value={queue.completed} color="text-green-400" />
              <QueueCount label="Failed" value={queue.failed} color="text-red-400" />
              <QueueCount label="Delay" value={queue.delayed} color="text-yellow-400" />
            </div>
            <a
              href={`/queues?name=${queue.name}`}
              className="mt-4 block text-center text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              View Details
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  const borderColor: Record<string, string> = {
    green: 'border-green-800',
    blue: 'border-blue-800',
    red: 'border-red-800',
    yellow: 'border-yellow-800',
  };

  return (
    <div
      className={`rounded-xl border ${
        borderColor[color] || 'border-slate-700'
      } bg-slate-800 p-5`}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-400">{title}</p>
        {icon}
      </div>
      <p className="mt-2 text-3xl font-bold text-white">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

function QueueCount({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div>
      <p className={`text-lg font-semibold ${color}`}>{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
