import { ClipboardList, Plus } from 'lucide-react';
import type { Task } from '../types/task';
import { TaskCard } from './TaskCard';

interface TaskListProps {
  tasks: Task[];
  totalCount: number;
  loading: boolean;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onCreateNew: () => void;
  onResetFilters: () => void;
}

export function TaskList({
  tasks,
  totalCount,
  loading,
  onToggleComplete,
  onEdit,
  onDelete,
  onCreateNew,
  onResetFilters,
}: TaskListProps) {
  if (loading) {
    return (
      <div className="space-y-3" aria-label="Loading tasks">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
          >
            <div className="h-4 w-1/3 rounded bg-slate-200" />
            <div className="mt-3 h-3 w-2/3 rounded bg-slate-100" />
            <div className="mt-4 h-3 w-1/4 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    const hasAnyTasks = totalCount > 0;
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <ClipboardList className="h-7 w-7" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900">
          {hasAnyTasks ? 'No tasks match your filters' : 'No tasks yet'}
        </h3>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          {hasAnyTasks
            ? 'Try adjusting your search query, status, or priority filter to find what you are looking for.'
            : 'Stay organized and boost your productivity by creating your first task.'}
        </p>
        {hasAnyTasks ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Clear all filters
          </button>
        ) : (
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Create Your First Task
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onToggleComplete={onToggleComplete}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
