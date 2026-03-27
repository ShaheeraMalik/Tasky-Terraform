'use client';

import { useEffect, useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

type Task = {
  _id: string;
  title: string;
  completed: boolean;
  createdAt: string;
};

type Filter = 'all' | 'active' | 'completed';

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const fetchTasks = async () => {
    const res = await fetch(`${API}/api/tasks`);
    const data = await res.json();
    setTasks(data);
    setLoading(false);
  };

  useEffect(() => { fetchTasks(); }, []);

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setAdding(true);
    await fetch(`${API}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: title.trim() }),
    });
    setTitle('');
    setAdding(false);
    fetchTasks();
  };

  const toggleTask = async (id: string, completed: boolean) => {
    await fetch(`${API}/api/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !completed }),
    });
    fetchTasks();
  };

  const deleteTask = async (id: string) => {
    await fetch(`${API}/api/tasks/${id}`, { method: 'DELETE' });
    fetchTasks();
  };

  const clearCompleted = async () => {
    const done = tasks.filter((t) => t.completed);
    await Promise.all(done.map((t) => fetch(`${API}/api/tasks/${t._id}`, { method: 'DELETE' })));
    fetchTasks();
  };

  const total = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const activeCount = total - completedCount;
  const progress = total === 0 ? 0 : Math.round((completedCount / total) * 100);

  const filtered = tasks.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-bold text-sm">T</div>
          <span className="text-white font-semibold text-lg tracking-tight">Tasky</span>
        </div>
        <span className="text-slate-500 text-sm">{completedCount}/{total} done</span>
      </header>

      <main className="flex-1 flex flex-col items-center px-4 py-10">
        <div className="w-full max-w-xl">

          {/* Hero */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-1">My Tasks</h1>
            <p className="text-slate-400 text-sm">
              {activeCount === 0 && total > 0
                ? 'All done! Great work.'
                : activeCount === 0
                ? 'Add a task to get started.'
                : `${activeCount} task${activeCount !== 1 ? 's' : ''} remaining`}
            </p>
          </div>

          {/* Progress bar */}
          {total > 0 && (
            <div className="mb-6">
              <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                <span>Progress</span>
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              { label: 'Total', value: total, color: 'text-slate-300' },
              { label: 'Active', value: activeCount, color: 'text-indigo-400' },
              { label: 'Done', value: completedCount, color: 'text-emerald-400' },
            ].map((s) => (
              <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
                <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-slate-500 text-xs mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Add task form */}
          <form onSubmit={addTask} className="flex gap-2 mb-5">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
            />
            <button
              type="submit"
              disabled={adding || !title.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
            >
              {adding ? '...' : 'Add'}
            </button>
          </form>

          {/* Filter tabs */}
          <div className="flex gap-1 bg-slate-900 rounded-xl p-1 mb-4 border border-slate-800">
            {(['all', 'active', 'completed'] as Filter[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`flex-1 py-1.5 text-sm rounded-lg font-medium capitalize transition-colors ${
                  filter === f
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Task list */}
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-4xl mb-3">
                {filter === 'completed' ? '🎉' : filter === 'active' ? '✅' : '📋'}
              </div>
              <p className="text-slate-500 text-sm">
                {filter === 'completed'
                  ? 'No completed tasks yet.'
                  : filter === 'active'
                  ? 'No active tasks. All done!'
                  : 'No tasks yet. Add one above!'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {filtered.map((task) => (
                <div
                  key={task._id}
                  className={`group flex items-center gap-3 rounded-xl px-4 py-3 border transition-all ${
                    task.completed
                      ? 'bg-slate-900/50 border-slate-800/50'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Checkbox */}
                  <button
                    onClick={() => toggleTask(task._id, task.completed)}
                    className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                      task.completed
                        ? 'bg-emerald-500 border-emerald-500'
                        : 'border-slate-600 hover:border-indigo-400'
                    }`}
                  >
                    {task.completed && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>

                  {/* Title */}
                  <span
                    className={`flex-1 text-sm transition-all ${
                      task.completed ? 'line-through text-slate-500' : 'text-slate-200'
                    }`}
                  >
                    {task.title}
                  </span>

                  {/* Delete */}
                  <button
                    onClick={() => deleteTask(task._id)}
                    className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-all text-lg leading-none px-1"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Clear completed */}
          {completedCount > 0 && (
            <div className="mt-5 flex justify-end">
              <button
                onClick={clearCompleted}
                className="text-xs text-slate-500 hover:text-red-400 transition-colors"
              >
                Clear {completedCount} completed
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
