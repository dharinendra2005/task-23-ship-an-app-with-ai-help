import { ArrowRight, Calendar, CheckCircle2, Circle } from 'lucide-react';
import type { Task } from '../types/task';
import { formatDueDate, isTaskOverdue } from '../utils/taskUtils';

interface RecentTasksProps {
  tasks: Task[];
  onToggleComplete: (task: Task) => void;
  onViewAll: () => void;
}

export function RecentTasks({
  tasks,
  onToggleComplete,
  onViewAll,
}: RecentTasksProps) {
  return (
    <section
      aria-label="Recent tasks"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Recent Tasks
          </h2>
          <p className="text-xs text-slate-500">
            Your latest added activities
          </p>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-700"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center">
          <p className="text-sm font-medium text-slate-600">
            No recent tasks yet
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Create your first task to track progress here.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {tasks.map((task) => {
            const completed = task.status === 'completed';
            const overdue = isTaskOverdue(task);

            return (
              <li
                key={task.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleComplete(task)}
                    aria-label={
                      completed
                        ? `Mark "${task.title}" as pending`
                        : `Mark "${task.title}" as completed`
                    }
                    className="shrink-0 text-slate-400 transition hover:text-indigo-600"
                  >
                    {completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <p
                      className={`truncate text-sm font-medium ${
                        completed
                          ? 'text-slate-400 line-through'
                          : 'text-slate-900'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDueDate(task.due_date)}
                      </span>
                      {overdue && (
                        <span className="font-semibold text-rose-600">
                          Overdue
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                    task.priority === 'high'
                      ? 'bg-rose-50 text-rose-700'
                      : task.priority === 'medium'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {task.priority}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
