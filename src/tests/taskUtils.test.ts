import { describe, expect, it } from 'vitest';
import type { Task } from '../types/task';
import {
  calculateDashboardStats,
  filterAndSortTasks,
  getRecentTasks,
  isTaskOverdue,
  validateTaskInput,
} from '../utils/taskUtils';

const NOW = new Date('2026-12-15T12:00:00.000Z');

const sampleTasks: Task[] = [
  {
    id: 't1',
    user_id: 'u1',
    title: 'Submit internship report',
    description: 'Finalize Task 23 documentation',
    priority: 'high',
    status: 'pending',
    due_date: '2026-12-10T23:59:59.000Z', // overdue
    created_at: '2026-12-01T10:00:00.000Z',
    updated_at: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 't2',
    user_id: 'u1',
    title: 'Write unit tests',
    description: 'Cover auth and task CRUD with Vitest',
    priority: 'medium',
    status: 'completed',
    due_date: '2026-12-12T23:59:59.000Z', // past due, but completed
    created_at: '2026-12-05T10:00:00.000Z',
    updated_at: '2026-12-11T10:00:00.000Z',
  },
  {
    id: 't3',
    user_id: 'u1',
    title: 'Deploy to Vercel',
    description: 'Configure production env vars and verify',
    priority: 'high',
    status: 'pending',
    due_date: '2026-12-20T23:59:59.000Z', // upcoming
    created_at: '2026-12-10T10:00:00.000Z',
    updated_at: '2026-12-10T10:00:00.000Z',
  },
  {
    id: 't4',
    user_id: 'u1',
    title: 'Clean up backlog',
    description: 'Review low priority items',
    priority: 'low',
    status: 'pending',
    due_date: null,
    created_at: '2026-12-12T10:00:00.000Z',
    updated_at: '2026-12-12T10:00:00.000Z',
  },
];

describe('taskUtils', () => {
  it('identifies overdue tasks accurately without flagging completed or dateless tasks', () => {
    expect(isTaskOverdue(sampleTasks[0], NOW)).toBe(true);
    expect(isTaskOverdue(sampleTasks[1], NOW)).toBe(false);
    expect(isTaskOverdue(sampleTasks[2], NOW)).toBe(false);
    expect(isTaskOverdue(sampleTasks[3], NOW)).toBe(false);
  });

  it('calculates dashboard statistics and completion rate', () => {
    expect(calculateDashboardStats([], NOW)).toEqual({
      total: 0,
      completed: 0,
      pending: 0,
      overdue: 0,
      completionRate: 0,
    });

    expect(calculateDashboardStats(sampleTasks, NOW)).toEqual({
      total: 4,
      completed: 1,
      pending: 3,
      overdue: 1,
      completionRate: 25,
    });
  });

  it('filters by search query across title and description', () => {
    const result = filterAndSortTasks(
      sampleTasks,
      {
        search: 'vitest',
        status: 'all',
        priority: 'all',
        sortBy: 'created_desc',
      },
      NOW,
    );
    expect(result.map((t) => t.id)).toEqual(['t2']);
  });

  it('filters by overdue status and priority', () => {
    const overdueOnly = filterAndSortTasks(
      sampleTasks,
      {
        search: '',
        status: 'overdue',
        priority: 'all',
        sortBy: 'deadline_asc',
      },
      NOW,
    );
    expect(overdueOnly.map((t) => t.id)).toEqual(['t1']);

    const highPending = filterAndSortTasks(
      sampleTasks,
      {
        search: '',
        status: 'pending',
        priority: 'high',
        sortBy: 'deadline_asc',
      },
      NOW,
    );
    expect(highPending.map((t) => t.id)).toEqual(['t1', 't3']);
  });

  it('sorts by deadline ascending and places tasks without deadlines last', () => {
    const sortedAsc = filterAndSortTasks(
      sampleTasks,
      {
        search: '',
        status: 'all',
        priority: 'all',
        sortBy: 'deadline_asc',
      },
      NOW,
    );
    expect(sortedAsc.map((t) => t.id)).toEqual(['t1', 't2', 't3', 't4']);

    const sortedDesc = filterAndSortTasks(
      sampleTasks,
      {
        search: '',
        status: 'all',
        priority: 'all',
        sortBy: 'deadline_desc',
      },
      NOW,
    );
    expect(sortedDesc.map((t) => t.id)).toEqual(['t3', 't2', 't1', 't4']);
  });

  it('returns most recent tasks sorted by created_at descending', () => {
    const recent = getRecentTasks(sampleTasks, 2);
    expect(recent.map((t) => t.id)).toEqual(['t4', 't3']);
  });

  it('validates task title and description lengths', () => {
    expect(validateTaskInput({ title: '   ', description: '' })).toHaveProperty(
      'title',
    );
    expect(
      validateTaskInput({ title: 'Valid task', description: 'Details' }),
    ).toEqual({});
  });
});
