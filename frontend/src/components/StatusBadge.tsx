'use client';

import { JobStatus } from '@/lib/types';

const statusConfig: Record<
  JobStatus,
  { label: string; bg: string; text: string; dot: string }
> = {
  waiting: {
    label: 'Waiting',
    bg: 'bg-slate-700',
    text: 'text-slate-300',
    dot: 'bg-slate-400',
  },
  active: {
    label: 'Active',
    bg: 'bg-blue-900/50',
    text: 'text-blue-400',
    dot: 'bg-blue-500',
  },
  completed: {
    label: 'Completed',
    bg: 'bg-green-900/50',
    text: 'text-green-400',
    dot: 'bg-green-500',
  },
  failed: {
    label: 'Failed',
    bg: 'bg-red-900/50',
    text: 'text-red-400',
    dot: 'bg-red-500',
  },
  delayed: {
    label: 'Delayed',
    bg: 'bg-yellow-900/50',
    text: 'text-yellow-400',
    dot: 'bg-yellow-500',
  },
};

interface StatusBadgeProps {
  status: JobStatus;
  size?: 'sm' | 'md';
}

export default function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.waiting;
  const padding = size === 'sm' ? 'px-2 py-0.5' : 'px-3 py-1';
  const fontSize = size === 'sm' ? 'text-xs' : 'text-sm';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ${padding} ${config.bg} ${config.text} ${fontSize} font-medium`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${config.dot} ${
          status === 'active' ? 'animate-pulse' : ''
        }`}
      />
      {config.label}
    </span>
  );
}
