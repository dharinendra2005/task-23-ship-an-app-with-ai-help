import { useCallback, useEffect, useState } from 'react';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import type { CreateTaskInput, Task, UpdateTaskInput } from '../types/task';

interface UseTasksResult {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  refreshTasks: () => Promise<void>;
  createTask: (input: CreateTaskInput) => Promise<Task>;
  updateTask: (id: string, input: UpdateTaskInput) => Promise<Task>;
  deleteTask: (id: string) => Promise<void>;
  toggleTaskCompletion: (task: Task) => Promise<Task>;
}

export function useTasks(userId: string | undefined): UseTasksResult {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refreshTasks = useCallback(async () => {
    if (!userId || !isSupabaseConfigured) {
      setTasks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const client = getSupabaseClient();
      const { data, error: fetchError } = await client
        .from('tasks')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (fetchError) {
        throw new Error(fetchError.message);
      }

      setTasks((data as Task[]) ?? []);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load tasks.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void refreshTasks();
  }, [refreshTasks]);

  const createTask = useCallback(
    async (input: CreateTaskInput): Promise<Task> => {
      if (!userId) {
        throw new Error('You must be signed in to create a task.');
      }

      const client = getSupabaseClient();
      const payload = {
        user_id: userId,
        title: input.title.trim(),
        description: input.description.trim(),
        priority: input.priority,
        status: 'pending' as const,
        due_date: input.due_date,
      };

      const { data, error: insertError } = await client
        .from('tasks')
        .insert(payload)
        .select('*')
        .single();

      if (insertError) {
        throw new Error(insertError.message);
      }

      const created = data as Task;
      setTasks((prev) => [created, ...prev]);
      return created;
    },
    [userId],
  );

  const updateTask = useCallback(
    async (id: string, input: UpdateTaskInput): Promise<Task> => {
      if (!userId) {
        throw new Error('You must be signed in to update a task.');
      }

      const client = getSupabaseClient();
      const payload: UpdateTaskInput = {
        ...(input.title !== undefined ? { title: input.title.trim() } : {}),
        ...(input.description !== undefined
          ? { description: input.description.trim() }
          : {}),
        ...(input.priority !== undefined ? { priority: input.priority } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.due_date !== undefined ? { due_date: input.due_date } : {}),
      };

      const { data, error: updateError } = await client
        .from('tasks')
        .update(payload)
        .eq('id', id)
        .eq('user_id', userId)
        .select('*')
        .single();

      if (updateError) {
        throw new Error(updateError.message);
      }

      const updated = data as Task;
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      return updated;
    },
    [userId],
  );

  const deleteTask = useCallback(
    async (id: string): Promise<void> => {
      if (!userId) {
        throw new Error('You must be signed in to delete a task.');
      }

      const client = getSupabaseClient();
      const { error: deleteError } = await client
        .from('tasks')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (deleteError) {
        throw new Error(deleteError.message);
      }

      setTasks((prev) => prev.filter((t) => t.id !== id));
    },
    [userId],
  );

  const toggleTaskCompletion = useCallback(
    async (task: Task): Promise<Task> => {
      const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
      return updateTask(task.id, { status: nextStatus });
    },
    [updateTask],
  );

  return {
    tasks,
    loading,
    error,
    refreshTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
  };
}
