'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, RefreshCw, Database } from 'lucide-react';
import QueueStats from '@/components/QueueStats';
import QueueChart from '@/components/QueueChart';
import JobTable from '@/components/JobTable';
import CreateJobForm from '@/components/CreateJobForm';
import { Job } from '@/lib/types';
import { getJobs } from '@/lib/api';

export default function DashboardPage() {
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loadingJobs, setLoadingJobs] = useState(true);

  const fetchRecentJobs = useCallback(async () => {
    try {
      const queues = ['email', 'report', 'notification'];
      const allJobs = await Promise.all(
        queues.map(async (q) => {
          try {
            const jobs = await getJobs(q, undefined, 20);
            return jobs.map((j) => ({ ...j, queueName: q }));
          } catch {
            return [];
          }
        }),
      );

      const merged = allJobs
        .flat()
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 30);

      setRecentJobs(merged);
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
    } finally {
      setLoadingJobs(false);
    }
  }, []);

  useEffect(() => {
    fetchRecentJobs();
    const interval = setInterval(fetchRecentJobs, 5000);
    return () => clearInterval(interval);
  }, [fetchRecentJobs, refreshKey]);

  const handleRefresh = () => {
    setRefreshKey((k) => k + 1);
    fetchRecentJobs();
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Database className="h-7 w-7 text-blue-500" />
            <div>
              <h1 className="text-xl font-bold text-white">
                Redis Queue Monitor
              </h1>
              <p className="text-xs text-slate-500">
                Real-time job processing dashboard
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
            <button
              onClick={() => setShowCreateForm(true)}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Create Job
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-6 py-8 space-y-8">
        {/* Stats + Queue Cards */}
        <QueueStats key={refreshKey} />

        {/* Throughput Chart */}
        <QueueChart />

        {/* Recent Jobs */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Recent Jobs</h2>
            <span className="text-sm text-slate-500">
              Showing latest across all queues
            </span>
          </div>
          {loadingJobs ? (
            <div className="h-48 animate-pulse rounded-xl bg-slate-800" />
          ) : (
            <JobTable jobs={recentJobs} onRefresh={fetchRecentJobs} />
          )}
        </div>
      </main>

      {/* Create Job Modal */}
      <CreateJobForm
        isOpen={showCreateForm}
        onClose={() => setShowCreateForm(false)}
        onCreated={handleRefresh}
      />
    </div>
  );
}
