'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { Task, TaskStatus, TaskPriority } from '@/lib/types';
import { SEED_PROJECTS } from '@/lib/seed';
import TaskModal from './TaskModal';

const ALL_PROJECTS = ['General', ...SEED_PROJECTS.map(p => p.name)];

const PRIORITY_COLORS: Record<string, { bg: string; text: string }> = {
  High:   { bg: '#fee2e2', text: '#ef4444' },
  Medium: { bg: '#fef3c7', text: '#d97706' },
  Low:    { bg: '#f3f4f6', text: '#6b7280' },
};

const STATUS_DOT: Record<TaskStatus, string> = {
  todo:       '#9ca3af',
  inprogress: '#0088c8',
  done:       '#16a34a',
};

export default function TasksClient() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showDone, setShowDone] = useState(false);

  const fetchTasks = useCallback(async () => {
    const res = await fetch('/api/tasks');
    const data = await res.json();
    setTasks(data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  async function handleSave(data: Partial<Task>) {
    if (editingTask) {
      const res = await fetch(`/api/tasks/${editingTask.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const updated = await res.json();
      setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
    } else {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const created = await res.json();
      setTasks(prev => [...prev, created]);
    }
    setModalOpen(false);
    setEditingTask(null);
  }

  async function handleDelete(id: string) {
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
    setTasks(prev => prev.filter(t => t.id !== id));
  }

  async function handleToggle(task: Task) {
    const newStatus: TaskStatus = task.status === 'done' ? 'todo' : 'done';
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });
    const updated = await res.json();
    setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
  }

  async function handleQuickAdd(project: string, title: string) {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, project, status: 'todo', priority: 'Medium' }),
    });
    const created = await res.json();
    setTasks(prev => [...prev, created]);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400 text-sm">Loading tasks...</div>
      </div>
    );
  }

  const openCount = tasks.filter(t => t.status !== 'done').length;
  const doneCount = tasks.filter(t => t.status === 'done').length;

  return (
    <div className="p-6 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#0e2340' }}>Tasks</h1>
          <p className="text-sm text-gray-500 mt-1">
            {openCount} open &middot; {doneCount} done
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-500 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showDone}
              onChange={e => setShowDone(e.target.checked)}
              className="rounded"
            />
            Show completed
          </label>
          <button
            onClick={() => { setEditingTask(null); setModalOpen(true); }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold transition-opacity hover:opacity-90"
            style={{ backgroundColor: '#0088c8' }}
          >
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add task
          </button>
        </div>
      </div>

      {/* Project cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {ALL_PROJECTS.map(project => {
          const projectTasks = tasks.filter(t => t.project === project);
          const openTasks = projectTasks.filter(t => t.status !== 'done');
          const doneTasks = projectTasks.filter(t => t.status === 'done');
          const visibleTasks = showDone ? projectTasks : openTasks;

          // Sort: inprogress first, then todo, then done; within each group sort by due date then created
          const sorted = [...visibleTasks].sort((a, b) => {
            const order: Record<TaskStatus, number> = { inprogress: 0, todo: 1, done: 2 };
            if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
            if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
            if (a.dueDate) return -1;
            if (b.dueDate) return 1;
            return a.createdAt.localeCompare(b.createdAt);
          });

          // Don't render the card if there are no tasks and it's "General"
          if (project === 'General' && projectTasks.length === 0) return null;

          return (
            <ProjectCard
              key={project}
              project={project}
              tasks={sorted}
              openCount={openTasks.length}
              doneCount={doneTasks.length}
              onToggle={handleToggle}
              onEdit={task => { setEditingTask(task); setModalOpen(true); }}
              onDelete={handleDelete}
              onQuickAdd={handleQuickAdd}
            />
          );
        })}
      </div>

      {/* Modal */}
      {modalOpen && (
        <TaskModal
          task={editingTask}
          onSave={handleSave}
          onClose={() => { setModalOpen(false); setEditingTask(null); }}
        />
      )}
    </div>
  );
}

function ProjectCard({
  project, tasks, openCount, doneCount,
  onToggle, onEdit, onDelete, onQuickAdd,
}: {
  project: string;
  tasks: Task[];
  openCount: number;
  doneCount: number;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onQuickAdd: (project: string, title: string) => void;
}) {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && input.trim()) {
      onQuickAdd(project, input.trim());
      setInput('');
    }
  }

  return (
    <div
      className="flex flex-col rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden"
      style={{ height: 360 }}
    >
      {/* Card header */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b border-gray-100 flex-shrink-0"
        style={{ backgroundColor: '#f9fafb' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="text-sm font-semibold truncate"
            style={{ color: '#0e2340' }}
          >
            {project}
          </span>
          {openCount > 0 && (
            <span
              className="text-xs font-semibold px-1.5 py-0.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: '#e6f7fd', color: '#046596' }}
            >
              {openCount}
            </span>
          )}
          {doneCount > 0 && (
            <span className="text-xs text-gray-400 flex-shrink-0">{doneCount} done</span>
          )}
        </div>
      </div>

      {/* Task list — scrollable */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
        {tasks.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-xs text-gray-300">No tasks yet</p>
          </div>
        ) : (
          tasks.map(task => (
            <TaskRow
              key={task.id}
              task={task}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        )}
      </div>

      {/* Quick-add input */}
      <div className="flex-shrink-0 border-t border-gray-100 px-3 py-2">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a task, press Enter"
          className="w-full text-xs px-2 py-1.5 rounded-lg border border-gray-200 text-gray-700 placeholder-gray-300 focus:outline-none focus:border-blue-300 bg-gray-50"
        />
      </div>
    </div>
  );
}

function TaskRow({
  task, onToggle, onEdit, onDelete,
}: {
  task: Task;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}) {
  const isDone = task.status === 'done';
  const isInProgress = task.status === 'inprogress';
  const pc = PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.Low;

  return (
    <div className="group flex items-start gap-2 px-1 py-1.5 rounded-lg hover:bg-gray-50 transition-colors">
      {/* Checkbox */}
      <button
        onClick={() => onToggle(task)}
        className="flex-shrink-0 mt-0.5 w-4 h-4 rounded border-2 flex items-center justify-center transition-all"
        style={{
          backgroundColor: isDone ? '#16a34a' : 'transparent',
          borderColor: isDone ? '#16a34a' : isInProgress ? '#0088c8' : '#d1d5db',
        }}
        title={isDone ? 'Mark incomplete' : 'Mark complete'}
      >
        {isDone && (
          <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
            <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        {isInProgress && !isDone && (
          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#0088c8' }} />
        )}
      </button>

      {/* Title + meta */}
      <div className="flex-1 min-w-0">
        <p
          className="text-xs leading-snug cursor-pointer hover:underline"
          style={{
            color: isDone ? '#9ca3af' : '#1f2937',
            textDecoration: isDone ? 'line-through' : 'none',
          }}
          onClick={() => onEdit(task)}
        >
          {task.title}
        </p>
        {/* Badges row */}
        <div className="flex flex-wrap items-center gap-1 mt-0.5">
          {task.priority !== 'Low' && (
            <span
              className="text-[10px] px-1.5 py-0 rounded-full font-medium leading-4"
              style={{ backgroundColor: pc.bg, color: pc.text }}
            >
              {task.priority}
            </span>
          )}
          {isInProgress && (
            <span className="text-[10px] px-1.5 py-0 rounded-full font-medium leading-4" style={{ backgroundColor: '#e6f7fd', color: '#0088c8' }}>
              In progress
            </span>
          )}
          {task.dueDate && (
            <span className="text-[10px] text-gray-400 leading-4">
              Due {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>
      </div>

      {/* Delete — visible on hover */}
      <button
        onClick={() => onDelete(task.id)}
        className="flex-shrink-0 mt-0.5 w-4 h-4 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 hover:text-red-400"
        title="Delete"
      >
        <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
