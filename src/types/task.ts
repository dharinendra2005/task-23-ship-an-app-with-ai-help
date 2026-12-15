export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskStatus = 'pending' | 'completed';

export type TaskStatusFilter = 'all' | 'pending' | 'completed' | 'overdue';

export type TaskPriorityFilter = 'all' | TaskPriority;

export type TaskSortOption =
  | 'deadline_asc'
  | 'deadline_desc'
  | 'created_desc'
  | 'priority_desc';

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskInput {
  title: string;
  description: string;
  priority: TaskPriority;
  due_date: string | null;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  due_date?: string | null;
}

export interface TaskFilterState {
  search: string;
  status: TaskStatusFilter;
  priority: TaskPriorityFilter;
  sortBy: TaskSortOption;
}

export interface DashboardStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  completionRate: number;
}
