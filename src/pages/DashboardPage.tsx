import { useMemo, useState } from 'react';
import { AlertCircle, Menu, Plus, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import { RecentTasks } from '../components/RecentTasks';
import { Sidebar, type SidebarTab } from '../components/Sidebar';
import { StatsCards } from '../components/StatsCards';
import { TaskFilters } from '../components/TaskFilters';
import { TaskFormModal } from '../components/TaskFormModal';
import { TaskList } from '../components/TaskList';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import { useToast } from '../hooks/useToast';
import type {
  CreateTaskInput,
  Task,
  TaskFilterState,
  UpdateTaskInput,
} from '../types/task';
import {
  calculateDashboardStats,
  filterAndSortTasks,
  getRecentTasks,
} from '../utils/taskUtils';

const DEFAULT_FILTERS: TaskFilterState = {
  search: '',
  status: 'all',
  priority: 'all',
  sortBy: 'deadline_asc',
};

export function DashboardPage() {
  const { user, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const {
    tasks,
    loading,
    error,
    refreshTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
  } = useTasks(user?.id);

  const [activeTab, setActiveTab] = useState<SidebarTab>('overview');
  const [filters, setFilters] = useState<TaskFilterState>(DEFAULT_FILTERS);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const stats = useMemo(() => calculateDashboardStats(tasks), [tasks]);
  const recentTasks = useMemo(() => getRecentTasks(tasks, 5), [tasks]);
  const filteredTasks = useMemo(
    () => filterAndSortTasks(tasks, filters),
    [tasks, filters],
  );

  const userName =
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split('@')[0] ||
    'User';
  const userEmail = user?.email || '';

  const handleSelectSidebarTab = (tab: SidebarTab) => {
    setActiveTab(tab);
    if (tab === 'overview') {
      setFilters((prev) => ({ ...prev, status: 'all' }));
    } else {
      setFilters((prev) => ({ ...prev, status: tab }));
    }
  };

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setFormModalOpen(true);
  };

  const handleTaskFormSubmit = async (
    payload: CreateTaskInput | UpdateTaskInput,
    taskId?: string,
  ) => {
    if (taskId) {
      await updateTask(taskId, payload as UpdateTaskInput);
      showToast('success', 'Task updated', 'Your changes have been saved.');
    } else {
      await createTask(payload as CreateTaskInput);
      showToast('success', 'Task created', 'New task added to your workspace.');
    }
  };

  const handleConfirmDelete = async (task: Task) => {
    try {
      await deleteTask(task.id);
      setDeletingTask(null);
      showToast('success', 'Task deleted', `"${task.title}" was removed.`);
    } catch (err) {
      showToast(
        'error',
        'Delete failed',
        err instanceof Error ? err.message : 'Could not delete task.',
      );
    }
  };

  const handleToggleComplete = async (task: Task) => {
    try {
      const updated = await toggleTaskCompletion(task);
      showToast(
        'success',
        updated.status === 'completed'
          ? 'Task completed'
          : 'Task reopened',
        `"${updated.title}" marked as ${updated.status}.`,
      );
    } catch (err) {
      showToast(
        'error',
        'Update failed',
        err instanceof Error ? err.message : 'Could not update task status.',
      );
    }
  };

  const handleSignOut = async () => {
    const res = await signOut();
    if (res.error) {
      showToast('error', 'Sign out failed', res.error);
      return;
    }
    showToast('info', 'Signed out', 'See you next time.');
    navigate('/login', { replace: true });
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    if (activeTab !== 'overview') {
      setActiveTab('all');
    }
  };

  const pageTitle =
    activeTab === 'overview'
      ? 'Dashboard Overview'
      : activeTab === 'all'
        ? 'All Tasks'
        : activeTab === 'pending'
          ? 'Pending Tasks'
          : activeTab === 'completed'
            ? 'Completed Tasks'
            : 'Overdue Tasks';

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleSelectSidebarTab}
        stats={stats}
        userEmail={userEmail}
        userName={userName}
        onSignOut={handleSignOut}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  {pageTitle}
                </h1>
                <p className="text-xs text-slate-500 sm:text-sm">
                  Welcome back, {userName}. Stay on top of your daily tasks.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => void refreshTasks()}
                aria-label="Refresh tasks"
                title="Refresh tasks"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:bg-slate-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                />
              </button>
              <button
                type="button"
                onClick={handleOpenCreateModal}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                New Task
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {error && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900"
            >
              <div className="flex items-center gap-2.5 text-sm font-medium">
                <AlertCircle className="h-5 w-5 text-rose-600" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => void refreshTasks()}
                className="rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                Retry
              </button>
            </div>
          )}

          {activeTab === 'overview' && (
            <>
              <StatsCards stats={stats} />
              <RecentTasks
                tasks={recentTasks}
                onToggleComplete={handleToggleComplete}
                onViewAll={() => handleSelectSidebarTab('all')}
              />
            </>
          )}

          <section aria-label="Task management workspace" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                {activeTab === 'overview' ? 'Manage All Tasks' : pageTitle}
                <span className="ml-2 text-xs font-medium text-slate-500">
                  ({filteredTasks.length}{' '}
                  {filteredTasks.length === 1 ? 'task' : 'tasks'})
                </span>
              </h2>
            </div>

            <TaskFilters
              filters={filters}
              onChange={(next) => {
                setFilters(next);
                if (activeTab !== 'overview' && next.status !== activeTab) {
                  setActiveTab(next.status);
                }
              }}
              onReset={handleResetFilters}
            />

            <TaskList
              tasks={filteredTasks}
              totalCount={tasks.length}
              loading={loading}
              onToggleComplete={handleToggleComplete}
              onEdit={handleOpenEditModal}
              onDelete={(task) => setDeletingTask(task)}
              onCreateNew={handleOpenCreateModal}
              onResetFilters={handleResetFilters}
            />
          </section>
        </main>
      </div>

      <TaskFormModal
        isOpen={formModalOpen}
        editingTask={editingTask}
        onClose={() => {
          setFormModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleTaskFormSubmit}
      />

      <DeleteConfirmModal
        task={deletingTask}
        onCancel={() => setDeletingTask(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
