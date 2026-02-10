'use client';

import { useState } from 'react';
import { X, Send } from 'lucide-react';
import { CreateJobPayload } from '@/lib/types';
import { addJob } from '@/lib/api';

interface CreateJobFormProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const QUEUE_OPTIONS = ['email', 'report', 'notification'];

export default function CreateJobForm({
  isOpen,
  onClose,
  onCreated,
}: CreateJobFormProps) {
  const [queue, setQueue] = useState('email');
  const [name, setName] = useState('');
  const [dataStr, setDataStr] = useState('{\n  \n}');
  const [priority, setPriority] = useState(5);
  const [delay, setDelay] = useState(0);
  const [attempts, setAttempts] = useState(3);
  const [backoffType, setBackoffType] = useState<'fixed' | 'exponential'>('exponential');
  const [backoffDelay, setBackoffDelay] = useState(1000);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Job name is required');
      return;
    }

    let parsedData: Record<string, any> = {};
    try {
      parsedData = JSON.parse(dataStr);
    } catch {
      setError('Invalid JSON in data field');
      return;
    }

    setLoading(true);
    try {
      const payload: CreateJobPayload = {
        name: name.trim(),
        data: parsedData,
        priority,
        delay: delay > 0 ? delay : undefined,
        attempts,
        backoffType,
        backoffDelay,
      };

      await addJob(queue, payload);
      onCreated();
      resetForm();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create job');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setName('');
    setDataStr('{\n  \n}');
    setPriority(5);
    setDelay(0);
    setAttempts(3);
    setError('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-800 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-700 px-6 py-4">
          <h2 className="text-lg font-semibold text-white">Create New Job</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {error && (
            <div className="rounded-lg bg-red-900/30 px-4 py-2.5 text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Queue selector */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Queue
            </label>
            <div className="flex gap-2">
              {QUEUE_OPTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQueue(q)}
                  className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium capitalize transition-colors ${
                    queue === q
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Job name */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Job Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. send-welcome-email"
              className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* JSON data editor */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Data (JSON)
            </label>
            <textarea
              value={dataStr}
              onChange={(e) => setDataStr(e.target.value)}
              rows={4}
              className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 font-mono text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Priority slider */}
          <div>
            <label className="mb-1.5 flex items-center justify-between text-sm font-medium text-slate-300">
              <span>Priority</span>
              <span className="text-blue-400">{priority}</span>
            </label>
            <input
              type="range"
              min={1}
              max={10}
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value))}
              className="w-full accent-blue-500"
            />
            <div className="flex justify-between text-xs text-slate-500">
              <span>Highest (1)</span>
              <span>Lowest (10)</span>
            </div>
          </div>

          {/* Delay and Attempts row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Delay (ms)
              </label>
              <input
                type="number"
                value={delay}
                onChange={(e) => setDelay(Number(e.target.value))}
                min={0}
                className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Max Attempts
              </label>
              <input
                type="number"
                value={attempts}
                onChange={(e) => setAttempts(Number(e.target.value))}
                min={1}
                max={10}
                className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Backoff settings */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Backoff Type
              </label>
              <select
                value={backoffType}
                onChange={(e) =>
                  setBackoffType(e.target.value as 'fixed' | 'exponential')
                }
                className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="exponential">Exponential</option>
                <option value="fixed">Fixed</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Backoff Delay (ms)
              </label>
              <input
                type="number"
                value={backoffDelay}
                onChange={(e) => setBackoffDelay(Number(e.target.value))}
                min={0}
                className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {loading ? 'Creating...' : 'Create Job'}
          </button>
        </form>
      </div>
    </div>
  );
}
