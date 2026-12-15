import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastContainer } from '../components/ToastContainer';
import { ToastProvider } from '../hooks/useToast';
import { DashboardPage } from '../pages/DashboardPage';
import type { Task } from '../types/task';

const mockCreateTask = vi.fn();
const mockUpdateTask = vi.fn();
const mockDeleteTask = vi.fn();
const mockToggleTaskCompletion = vi.fn();
const mockRefreshTasks = vi.fn();
const mockSignOut = vi.fn();

let mockTasksState: {
  tasks: Task[];
  loading: boolean;
  error: string | null;
};

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    user: {
      id: 'user-123',
      email: 'alex@example.com',
      user_metadata: { full_name: 'Alex Morgan' },
    },
    loading: false,
    isConfigured: true,
    signOut: mockSignOut,
  }),
}));

vi.mock('../hooks/useTasks', () => ({
  useTasks: () => ({
    ...mockTasksState,
    refreshTasks: mockRefreshTasks,
    createTask: mockCreateTask,
    updateTask: mockUpdateTask,
    deleteTask: mockDeleteTask,
    toggleTaskCompletion: mockToggleTaskCompletion,
  }),
}));

const initialTasks: Task[] = [
  {
    id: 'task-1',
    user_id: 'user-123',
    title: 'Design database schema',
    description: 'Add RLS policies in Supabase',
    priority: 'high',
    status: 'completed',
    due_date: '2026-12-12T23:59:59.000Z',
    created_at: '2026-12-01T10:00:00.000Z',
    updated_at: '2026-12-02T10:00:00.000Z',
  },
  {
    id: 'task-2',
    user_id: 'user-123',
    title: 'Prepare deployment checklist',
    description: 'Verify Vercel environment variables',
    priority: 'medium',
    status: 'pending',
    due_date: '2020-01-01T23:59:59.000Z', // overdue relative to current year
    created_at: '2026-12-05T10:00:00.000Z',
    updated_at: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 'task-3',
    user_id: 'user-123',
    title: 'Write README guide',
    description: 'Include setup and testing instructions',
    priority: 'low',
    status: 'pending',
    due_date: '2099-12-31T23:59:59.000Z',
    created_at: '2026-12-08T10:00:00.000Z',
    updated_at: '2026-12-08T10:00:00.000Z',
  },
];

function renderDashboard() {
  return render(
    <ToastProvider>
      <MemoryRouter>
        <ToastContainer />
        <DashboardPage />
      </MemoryRouter>
    </ToastProvider>,
  );
}

describe('DashboardPage Task Management & Calculations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTasksState = {
      tasks: [...initialTasks],
      loading: false,
      error: null,
    };
    mockSignOut.mockResolvedValue({ error: null });
  });

  it('displays accurate dashboard counts and completion progress', () => {
    renderDashboard();

    const statsSection = screen.getByLabelText('Task statistics');
    expect(within(statsSection).getByText('Total Tasks')).toBeInTheDocument();
    expect(within(statsSection).getByText('3')).toBeInTheDocument();
    expect(within(statsSection).getByText('2')).toBeInTheDocument();
    expect(within(statsSection).getByText('33%')).toBeInTheDocument();
    expect(
      within(statsSection).getByText('1 of 3 tasks completed'),
    ).toBeInTheDocument();
  });

  it('validates and creates a new task through the modal', async () => {
    const user = userEvent.setup();
    mockCreateTask.mockResolvedValueOnce({
      id: 'task-4',
      user_id: 'user-123',
      title: 'Verify production build',
      description: 'Run tsc and vite build',
      priority: 'high',
      status: 'pending',
      due_date: null,
      created_at: '2026-12-15T10:00:00.000Z',
      updated_at: '2026-12-15T10:00:00.000Z',
    });

    renderDashboard();

    await user.click(screen.getByRole('button', { name: /new task/i }));

    const dialog = screen.getByRole('dialog');
    await user.click(
      within(dialog).getByRole('button', { name: /create task/i }),
    );
    expect(
      within(dialog).getByText('Task title is required.'),
    ).toBeInTheDocument();
    expect(mockCreateTask).not.toHaveBeenCalled();

    await user.type(
      within(dialog).getByLabelText(/task title/i),
      'Verify production build',
    );
    await user.type(
      within(dialog).getByLabelText(/description/i),
      'Run tsc and vite build',
    );
    await user.selectOptions(within(dialog).getByLabelText(/priority/i), 'high');
    await user.click(
      within(dialog).getByRole('button', { name: /create task/i }),
    );

    await waitFor(() => {
      expect(mockCreateTask).toHaveBeenCalledWith({
        title: 'Verify production build',
        description: 'Run tsc and vite build',
        priority: 'high',
        due_date: null,
      });
    });
  });

  it('edits an existing task via the edit modal', async () => {
    const user = userEvent.setup();
    mockUpdateTask.mockResolvedValueOnce({
      ...initialTasks[2],
      title: 'Update README guide',
    });

    renderDashboard();

    await user.click(
      screen.getByRole('button', { name: 'Edit "Write README guide"' }),
    );

    const dialog = screen.getByRole('dialog');
    const titleInput = within(dialog).getByLabelText(/task title/i);
    await user.clear(titleInput);
    await user.type(titleInput, 'Update README guide');
    await user.click(
      within(dialog).getByRole('button', { name: /save changes/i }),
    );

    await waitFor(() => {
      expect(mockUpdateTask).toHaveBeenCalledWith(
        'task-3',
        expect.objectContaining({
          title: 'Update README guide',
        }),
      );
    });
  });

  it('deletes a task after confirming in the delete modal', async () => {
    const user = userEvent.setup();
    mockDeleteTask.mockResolvedValueOnce(undefined);

    renderDashboard();

    await user.click(
      screen.getByRole('button', { name: 'Delete "Write README guide"' }),
    );

    const dialog = screen.getByRole('dialog');
    await user.click(
      within(dialog).getByRole('button', { name: /delete task/i }),
    );

    await waitFor(() => {
      expect(mockDeleteTask).toHaveBeenCalledWith('task-3');
    });
  });

  it('toggles task completion status', async () => {
    const user = userEvent.setup();
    mockToggleTaskCompletion.mockResolvedValueOnce({
      ...initialTasks[2],
      status: 'completed',
    });

    renderDashboard();

    const toggleButtons = screen.getAllByRole('button', {
      name: 'Mark "Write README guide" as completed',
    });
    await user.click(toggleButtons[0]);

    await waitFor(() => {
      expect(mockToggleTaskCompletion).toHaveBeenCalledWith(initialTasks[2]);
    });
  });

  it('searches and filters tasks by status and priority', async () => {
    const user = userEvent.setup();
    renderDashboard();

    const workspace = screen.getByLabelText('Task management workspace');

    await user.type(
      within(workspace).getByLabelText('Search tasks'),
      'deployment',
    );
    expect(
      within(workspace).getByText('Prepare deployment checklist'),
    ).toBeInTheDocument();
    expect(
      within(workspace).queryByText('Write README guide'),
    ).not.toBeInTheDocument();

    await user.click(within(workspace).getByLabelText('Reset filters'));
    await user.selectOptions(
      within(workspace).getByLabelText('Filter by status'),
      'completed',
    );
    expect(
      within(workspace).getByText('Design database schema'),
    ).toBeInTheDocument();
    expect(
      within(workspace).queryByText('Prepare deployment checklist'),
    ).not.toBeInTheDocument();
  });

  it('displays error banner and allows retry when task loading fails', async () => {
    const user = userEvent.setup();
    mockTasksState = {
      tasks: [],
      loading: false,
      error: 'Database connection timeout',
    };

    renderDashboard();

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Database connection timeout');
    await user.click(within(alert).getByRole('button', { name: /retry/i }));
    expect(mockRefreshTasks).toHaveBeenCalledTimes(1);
  });
});
