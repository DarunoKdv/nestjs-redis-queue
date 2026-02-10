'use client';

import { useState } from 'react';
import { Trash2, RotateCcw, ChevronDown, ChevronRight } from 'lucide-react';
import { Job, JobStatus } from '@/lib/types';
import { removeJob, retryJob } from '@/lib/api';
import StatusBadge from './StatusBadge';

interface JobTableProps {
  jobs: Job[];
  queueName?: string;
  onRefresh: () => void;
}

export default function JobTable({ jobs, queueName, onRefresh }: JobTableProps) {
  const [expandedJob, setExpandedJob] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleRetry = async (job: Job) => {
    const queue = queueName || job.queueName;
    if (!queue) return;

    setActionLoading(job.id);
    try {
      await retryJob(queue, job.id);
      onRefresh();
    } catch (err) {
      console.error('Failed to retry job:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemove = async (job: Job) => {
    const queue = queueName || job.queueName;
    if (!queue) return;

    setActionLoading(job.id);
    try {
      await removeJob(queue, job.id);
      onRefresh();
    } catch (err) {
      console.error('Failed to remove job:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const formatTime = (ts?: number) => {
    if (!ts) return '-';
    return new Date(ts).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatDuration = (start?: number, end?: number) => {
    if (!start || !end) return '-';
    const ms = end - start;
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  if (jobs.length === 0) {
    return (
      <div className="rounded-xl border border-slate-700 bg-slate-800 p-12 text-center">
        <p className="text-slate-400">No jobs found</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-800">
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-700 bg-slate-800/50">
            <th className="w-8 px-4 py-3"></th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">
              ID
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">
              Name
            </th>
            {!queueName && (
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">
                Queue
              </th>
            )}
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">
              Status
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">
              Progress
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">
              Created
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-400">
              Duration
            </th>
            <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-400">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-700/50">
          {jobs.map((job) => (
            <>
              <tr
                key={job.id}
                className="hover:bg-slate-750 transition-colors cursor-pointer hover:bg-slate-700/30"
                onClick={() =>
                  setExpandedJob(expandedJob === job.id ? null : job.id)
                }
              >
                <td className="px-4 py-3 text-slate-400">
                  {expandedJob === job.id ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-sm text-slate-300">
                  {job.id}
                </td>
                <td className="px-4 py-3 text-sm font-medium text-white">
                  {job.name}
                </td>
                {!queueName && (
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-slate-700 px-2 py-1 text-xs capitalize text-slate-300">
                      {job.queueName}
                    </span>
                  </td>
                )}
                <td className="px-4 py-3">
                  <StatusBadge status={job.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-700">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          job.status === 'failed'
                            ? 'bg-red-500'
                            : job.status === 'completed'
                              ? 'bg-green-500'
                              : 'bg-blue-500'
                        }`}
                        style={{ width: `${job.progress}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-400">
                      {job.progress}%
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-slate-400">
                  {formatTime(job.timestamp)}
                </td>
                <td className="px-4 py-3 text-sm text-slate-400">
                  {formatDuration(job.processedOn, job.finishedOn)}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    {job.status === 'failed' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRetry(job);
                        }}
                        disabled={actionLoading === job.id}
                        className="rounded-lg p-1.5 text-blue-400 hover:bg-blue-900/30 transition-colors disabled:opacity-50"
                        title="Retry"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemove(job);
                      }}
                      disabled={actionLoading === job.id}
                      className="rounded-lg p-1.5 text-red-400 hover:bg-red-900/30 transition-colors disabled:opacity-50"
                      title="Remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
              {expandedJob === job.id && (
                <tr key={`${job.id}-detail`} className="bg-slate-800/50">
                  <td colSpan={queueName ? 8 : 9} className="px-8 py-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <h4 className="mb-2 font-medium text-slate-300">
                          Job Data
                        </h4>
                        <pre className="overflow-auto rounded-lg bg-slate-900 p-3 text-xs text-slate-400">
                          {JSON.stringify(job.data, null, 2)}
                        </pre>
                      </div>
                      <div className="space-y-2">
                        <h4 className="mb-2 font-medium text-slate-300">
                          Details
                        </h4>
                        <Detail label="Priority" value={String(job.priority)} />
                        <Detail
                          label="Attempts"
                          value={`${job.attempts} / ${job.maxAttempts}`}
                        />
                        <Detail
                          label="Delay"
                          value={job.delay ? `${job.delay}ms` : 'None'}
                        />
                        {job.failedReason && (
                          <Detail
                            label="Error"
                            value={job.failedReason}
                            error
                          />
                        )}
                        {job.returnvalue && (
                          <div>
                            <span className="text-slate-500">Return:</span>
                            <pre className="mt-1 overflow-auto rounded-lg bg-slate-900 p-2 text-xs text-green-400">
                              {JSON.stringify(job.returnvalue, null, 2)}
                            </pre>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Detail({
  label,
  value,
  error = false,
}: {
  label: string;
  value: string;
  error?: boolean;
}) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-slate-500">{label}:</span>
      <span className={error ? 'text-red-400' : 'text-slate-300'}>
        {value}
      </span>
    </div>
  );
}
