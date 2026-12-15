import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useTasks } from '../hooks/useTasks';
import type { Task } from '../types/task';

const mockSelect = vi.fn();
const mockInsert = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();
const mockEq = vi.fn();
const mockOrder = vi.fn();
const mockSingle = vi.fn();
const mockFrom = vi.fn();

vi.mock('../lib/supabase', () => ({
  isSupabaseConfigured: true,
  getSupabaseClient: () => ({
    from: mockFrom,
  }),
}));

const sampleTask: Task = {
  id: 't-100',
  user_id: 'user-1',
  title: 'Test Supabase hook',
  description: 'Verify CRUD calls',
  priority: 'high',
  status: 'pending',
  due_date: null,
  created_at: '2026-12-15T10:00:00.000Z',
  updated_at: '2026-12-15T10:00:00.000Z',
};

describe('useTasks hook with Supabase client', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches tasks scoped to user_id on mount', async () => {
    mockOrder.mockResolvedValueOnce({ data: [sampleTask], error: null });
    mockEq.mockReturnValueOnce({ order: mockOrder });
    mockSelect.mockReturnValueOnce({ eq: mockEq });
    mockFrom.mockReturnValueOnce({ select: mockSelect });

    const { result } = renderHook(() => useTasks('user-1'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(mockFrom).toHaveBeenCalledWith('tasks');
    expect(mockEq).toHaveBeenCalledWith('user_id', 'user-1');
    expect(result.current.tasks).toEqual([sampleTask]);
    expect(result.current.error).toBeNull();
  });

  it('creates, updates, and deletes a task via Supabase', async () => {
    // Initial fetch
    mockOrder.mockResolvedValueOnce({ data: [], error: null });
    mockEq.mockReturnValueOnce({ order: mockOrder });
    mockSelect.mockReturnValueOnce({ eq: mockEq });
    mockFrom.mockReturnValueOnce({ select: mockSelect });

    const { result } = renderHook(() => useTasks('user-1'));
    await waitFor(() => expect(result.current.loading).toBe(false));

    // Create
    mockSingle.mockResolvedValueOnce({ data: sampleTask, error: null });
    mockSelect.mockReturnValueOnce({ single: mockSingle });
    mockInsert.mockReturnValueOnce({ select: mockSelect });
    mockFrom.mockReturnValueOnce({ insert: mockInsert });

    await act(async () => {
      await result.current.createTask({
        title: 'Test Supabase hook',
        description: 'Verify CRUD calls',
        priority: 'high',
        due_date: null,
      });
    });

    expect(result.current.tasks).toHaveLength(1);

    // Toggle completion -> update
    const completedTask: Task = { ...sampleTask, status: 'completed' };
    mockSingle.mockResolvedValueOnce({ data: completedTask, error: null });
    mockSelect.mockReturnValueOnce({ single: mockSingle });
    const mockEqUser = vi.fn().mockReturnValueOnce({ select: mockSelect });
    const mockEqId = vi.fn().mockReturnValueOnce({ eq: mockEqUser });
    mockUpdate.mockReturnValueOnce({ eq: mockEqId });
    mockFrom.mockReturnValueOnce({ update: mockUpdate });

    await act(async () => {
      await result.current.toggleTaskCompletion(sampleTask);
    });

    expect(result.current.tasks[0].status).toBe('completed');

    // Delete
    const mockDelEqUser = vi.fn().mockResolvedValueOnce({ error: null });
    const mockDelEqId = vi.fn().mockReturnValueOnce({ eq: mockDelEqUser });
    mockDelete.mockReturnValueOnce({ eq: mockDelEqId });
    mockFrom.mockReturnValueOnce({ delete: mockDelete });

    await act(async () => {
      await result.current.deleteTask(sampleTask.id);
    });

    expect(result.current.tasks).toHaveLength(0);
  });

  it('sets error state when Supabase fetch fails', async () => {
    mockOrder.mockResolvedValueOnce({
      data: null,
      error: { message: 'RLS policy violation' },
    });
    mockEq.mockReturnValueOnce({ order: mockOrder });
    mockSelect.mockReturnValueOnce({ eq: mockEq });
    mockFrom.mockReturnValueOnce({ select: mockSelect });

    const { result } = renderHook(() => useTasks('user-1'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe('RLS policy violation');
    expect(result.current.tasks).toEqual([]);
  });
});
