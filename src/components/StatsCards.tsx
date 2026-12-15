import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Layers,
  TrendingUp,
} from 'lucide-react';
import type { DashboardStats } from '../types/task';

interface StatsCardsProps {
  stats: DashboardStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      icon: Layers,
      iconBg: 'bg-indigo-50 text-indigo-600',
      borderAccent: 'border-slate-200',
    },
    {
      label: 'Completed',
      value: stats.completed,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600',
      borderAccent: 'border-slate-200',
    },
    {
      label: 'Pending',
      value: stats.pending,
      icon: Clock,
      iconBg: 'bg-amber-50 text-amber-600',
      borderAccent: 'border-slate-200',
    },
    {
      label: 'Overdue',
      value: stats.overdue,
      icon: AlertTriangle,
      iconBg:
        stats.overdue > 0
          ? 'bg-rose-50 text-rose-600'
          : 'bg-slate-100 text-slate-500',
      borderAccent:
        stats.overdue > 0 ? 'border-rose-200' : 'border-slate-200',
    },
  ];

  return (
    <section aria-label="Task statistics" className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-2xl border bg-white p-5 shadow-xs transition hover:shadow-sm ${card.borderAccent}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.iconBg}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Task Completion Progress
              </h2>
              <p className="text-xs text-slate-500">
                {stats.completed} of {stats.total} tasks completed
              </p>
            </div>
          </div>
          <span className="text-lg font-bold text-indigo-600">
            {stats.completionRate}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={stats.completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Task completion percentage"
          className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-sky-500 transition-all duration-300"
            style={{ width: `${stats.completionRate}%` }}
          />
        </div>
      </div>
    </section>
  );
}
