import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Circle,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { Task } from '../types/task';
import { formatDueDate, isTaskOverdue } from '../utils/taskUtils';

interface TaskCardProps {
  task: Task;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskCard({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const isCompleted = task.status === 'completed';
  const overdue = isTaskOverdue(task);

  const priorityBadge =
    task.priority === 'high'
      ? 'border-rose-200 bg-rose-50 text-rose-700'
      : task.priority === 'medium'
        ? 'border-amber-200 bg-amber-50 text-amber-700'
        : 'border-emerald-200 bg-emerald-50 text-emerald-700';

  return (
    <article
      className={`group rounded-2xl border bg-white p-4 shadow-xs transition hover:shadow-sm ${
        overdue
          ? 'border-rose-200 bg-rose-50/20'
          : isCompleted
            ? 'border-slate-200 bg-slate-50/60'
            : 'border-slate-200'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <button
            type="button"
            onClick={() => onToggleComplete(task)}
            aria-label={
              isCompleted
                ? `Mark "${task.title}" as pending`
                : `Mark "${task.title}" as completed`
            }
            className="mt-0.5 shrink-0 text-slate-400 transition hover:text-indigo-600"
          >
            {isCompleted ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            ) : (
              <Circle className="h-5 w-5" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3
                className={`text-base font-semibold break-words ${
                  isCompleted ? 'text-slate-400 line-through' : 'text-slate-900'
                }`}
              >
                {task.title}
              </h3>

              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${priorityBadge}`}
              >
                {task.priority}
              </span>

              {overdue && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                  <AlertCircle className="h-3 w-3" />
                  Overdue
                </span>
              )}

              {isCompleted && (
                <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  Completed
                </span>
              )}
            </div>

            {task.description && (
              <p
                className={`mt-1.5 text-sm leading-relaxed break-words ${
                  isCompleted ? 'text-slate-400' : 'text-slate-600'
                }`}
              >
                {task.description}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span
                className={`inline-flex items-center gap-1.5 ${
                  overdue ? 'font-semibold text-rose-600' : ''
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                Due: {formatDueDate(task.due_date)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit "${task.title}"`}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label={`Delete "${task.title}"`}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
