import type {
  DashboardStats,
  Task,
  TaskFilterState,
  TaskPriority,
} from '../types/task';

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

/**
 * Determines whether a task is overdue relative to the provided reference time.
 * Completed tasks or tasks without a due_date are never considered overdue.
 */
export function isTaskOverdue(task: Task, now: Date = new Date()): boolean {
  if (task.status === 'completed' || !task.due_date) {
    return false;
  }
  const dueTime = new Date(task.due_date).getTime();
  if (Number.isNaN(dueTime)) {
    return false;
  }
  return dueTime < now.getTime();
}

/**
 * Computes summary metrics for the dashboard overview cards and progress bar.
 */
export function calculateDashboardStats(
  tasks: Task[],
  now: Date = new Date(),
): DashboardStats {
  const total = tasks.length;
  let completed = 0;
  let pending = 0;
  let overdue = 0;

  for (const task of tasks) {
    if (task.status === 'completed') {
      completed += 1;
    } else {
      pending += 1;
      if (isTaskOverdue(task, now)) {
        overdue += 1;
      }
    }
  }

  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    total,
    completed,
    pending,
    overdue,
    completionRate,
  };
}

/**
 * Filters tasks by search term, status (including overdue), and priority,
 * then sorts them according to the selected sort option.
 */
export function filterAndSortTasks(
  tasks: Task[],
  filters: TaskFilterState,
  now: Date = new Date(),
): Task[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (query) {
      const matchesTitle = task.title.toLowerCase().includes(query);
      const matchesDesc = task.description.toLowerCase().includes(query);
      if (!matchesTitle && !matchesDesc) {
        return false;
      }
    }

    if (filters.status === 'pending' && task.status !== 'pending') {
      return false;
    }
    if (filters.status === 'completed' && task.status !== 'completed') {
      return false;
    }
    if (filters.status === 'overdue' && !isTaskOverdue(task, now)) {
      return false;
    }

    if (filters.priority !== 'all' && task.priority !== filters.priority) {
      return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sortBy) {
      case 'deadline_asc': {
        if (!a.due_date && !b.due_date) return 0;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      }
      case 'deadline_desc': {
        if (!a.due_date && !b.due_date) return 0;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(b.due_date).getTime() - new Date(a.due_date).getTime();
      }
      case 'priority_desc': {
        const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (diff !== 0) return diff;
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      }
      case 'created_desc':
      default:
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
    }
  });
}

/**
 * Returns the most recently created or updated tasks for the dashboard recent section.
 */
export function getRecentTasks(tasks: Task[], limit = 5): Task[] {
  return [...tasks]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .slice(0, limit);
}

/**
 * Converts a YYYY-MM-DD date input value into an ISO timestamp at 23:59:59 local time
 * so tasks due "today" are not marked overdue before the day ends.
 */
export function dateInputToIso(dateValue: string): string | null {
  const trimmed = dateValue.trim();
  if (!trimmed) return null;
  const [year, month, day] = trimmed.split('-').map(Number);
  if (!year || !month || !day) return null;
  const localEndOfDay = new Date(year, month - 1, day, 23, 59, 59, 999);
  return localEndOfDay.toISOString();
}

/**
 * Extracts a YYYY-MM-DD string in local time for populating an HTML date input.
 */
export function isoToDateInput(isoValue: string | null): string {
  if (!isoValue) return '';
  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats an ISO timestamp into a concise readable deadline label.
 */
export function formatDueDate(dueDate: string | null): string {
  if (!dueDate) return 'No deadline';
  const date = new Date(dueDate);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Validates create/edit task form inputs before submitting to Supabase.
 */
export function validateTaskInput(input: {
  title: string;
  description?: string;
  due_date?: string | null;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  const trimmedTitle = input.title.trim();

  if (!trimmedTitle) {
    errors.title = 'Task title is required.';
  } else if (trimmedTitle.length > 200) {
    errors.title = 'Task title must be 200 characters or fewer.';
  }

  if (input.description && input.description.length > 2000) {
    errors.description = 'Description must be 2000 characters or fewer.';
  }

  if (input.due_date) {
    const parsed = new Date(input.due_date);
    if (Number.isNaN(parsed.getTime())) {
      errors.due_date = 'Please provide a valid deadline date.';
    }
  }

  return errors;
}
