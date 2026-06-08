'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { Task, TaskStatus, TaskPriority } from '@/lib/types';
import { SEED_PROJECTS } from '@/lib/seed';
import TaskModal from './TaskModal';

const COLUMNS: { id: TaskStatus; label: string; color: string }[] = [
  { id: 'todo', label: 'To Do', color: '#6b7280' },
  { id: 'inprogress', label: 'In Progress', color: '#0088c8' },
  { id: 'done', label: 'Done', color: '#16a34a' },
];

const PROJECT_OPTIONS = ['General', ...SEED_PROJECTS.map(p => p.name)];

export default function TasksClient() {
  const searchParams = useSearchParams();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filterProject, setFilterProject] = useState(searchParams.get('project') || '');
  const [filterPriority, setFilterPriority] = useState('');
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<TaskStatus | null>(null);

  const fetchTasks = useCallback(async () => {
    const res = await fetch('/api/tasks');
    const data = await res.json();
    setTasks(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const filteredTasks = tasks.filter(t => {
    if (filterProject && t.project !== filterProject) return false;
    if (filterPriority && t.priority !== filterPriority) return false;
    return true;
  });

  const getColumn = (status: TaskStatus) =>
    filteredTasks.filter(t => t.status === status);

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

  async function handleStatusChange(task: Task, newStatus: TaskStatus) {
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });
    const updated = await res.json();
    setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
  }

  // Drag and drop
  function handleDragStart(e: React.DragEvent, taskId: string) {
    setDragging(taskId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('taskId', taskId);
  }

  function handleDragOver(e: React.DragEvent, status: TaskStatus) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOver(status);
  }

  function handleDrop(e: React.DragEvent, status: TaskStatus) {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    const task = tasks.find(t => t.id === taskId);
    if (task && task.status !== status) {
      handleStatusChange(task, status);
    }
    setDragging(null);
    setDragOver(null);
  }

  function handleDragEnd() {
    setDragging(null);
    setDragOver(null);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400 text-sm">Loading tasks...</div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#0e2340' }}>Tasks</h1>
          <p className="text-sm text-gray-500 mt-1">{tasks.filter(t => t.status !== 'done').length} open tasks</p>
        </div>
        <button
          onClick={() => { setEditingTask(null); setModalOpen(true); }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold transition-opacity hover:opacity-90 flex-shrink-0"
          style={{ backgroundColor: '#0088c8' }}
        >
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add task
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <select
          value={filterProject}
          onChange={e => setFilterProject(e.target.value)}
          className="px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none"
          style={{ color: filterProject ? '#0e2340' : '#9ca3af' }}
        >
          <option value="">All projects</option>
          {PROJECT_OPTIONS.map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <select
          value={filterPriority}
          onChange={e => setFilterPriority(e.target.value)}
          className="px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none"
          style={{ color: filterPriority ? '#0e2340' : '#9ca3af' }}
        >
          <option value="">All priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        {(filterProject || filterPriority) && (
          <button
            onClick={() => { setFilterProject(''); setFilterPriority(''); }}
            className="text-xs font-medium px-3 py-2 rounded-xl border border-gray-200 bg-white text-gray-500 hover:text-gray-700 transition-colors"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {COLUMNS.map(col => {
          const colTasks = getColumn(col.id);
          const isOver = dragOver === col.id;
          return (
            <div
              key={col.id}
              className="rounded-2xl transition-all"
              style={{
                backgroundColor: isOver ? '#e6f7fd' : '#f9fafb',
                border: `2px solid ${isOver ? '#0088c8' : '#e5e7eb'}`,
                minHeight: 400,
              }}
              onDragOver={e => handleDragOver(e, col.id)}
              onDrop={e => handleDrop(e, col.id)}
              onDragLeave={() => setDragOver(null)}
            >
              {/* Column header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block w-2 h-2 rounded-full"
                    style={{ backgroundColor: col.color }}
                  />
                  <span className="text-sm font-semibold text-gray-700">{col.label}</span>
                  <span
                    className="text-xs font-medium px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: `${col.color}15`, color: col.color }}
                  >
                    {colTasks.length}
                  </span>
                </div>
                <button
                  onClick={() => { setEditingTask(null); setModalOpen(true); }}
                  className="w-6 h-6 rounded-lg flex items-center justify-center transition-colors hover:bg-gray-200"
                  title="Add task"
                >
                  <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>

              {/* Cards */}
              <div className="p-3 space-y-2.5">
                {colTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    isDragging={dragging === task.id}
                    onEdit={() => { setEditingTask(task); setModalOpen(true); }}
                    onDelete={() => handleDelete(task.id)}
                    onStatusChange={handleStatusChange}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                  />
                ))}
                {colTasks.length === 0 && (
                  <div className="py-8 text-center text-sm text-gray-300">
                    Drop tasks here
                  </div>
                )}
              </div>
            </div>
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

function TaskCard({
  task, isDragging, onEdit, onDelete, onStatusChange, onDragStart, onDragEnd,
}: {
  task: Task;
  isDragging: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onDragEnd: () => void;
}) {
  const priorityColors: Record<string, { bg: string; text: string }> = {
    High: { bg: '#fee2e2', text: '#ef4444' },
    Medium: { bg: '#fef3c7', text: '#d97706' },
    Low: { bg: '#f3f4f6', text: '#6b7280' },
  };
  const pc = priorityColors[task.priority] || priorityColors.Low;

  const statusOptions: TaskStatus[] = ['todo', 'inprogress', 'done'];
  const statusLabels: Record<TaskStatus, string> = {
    todo: 'To Do',
    inprogress: 'In Progress',
    done: 'Done',
  };

  return (
    <div
      draggable
      onDragStart={e => onDragStart(e, task.id)}
      onDragEnd={onDragEnd}
      className="bg-white rounded-xl border border-gray-100 p-3.5 shadow-sm cursor-grab active:cursor-grabbing transition-all hover:shadow-md hover:border-gray-200"
      style={{ opacity: isDragging ? 0.4 : 1 }}
    >
      {/* Title + actions */}
      <div className="flex items-start gap-2">
        <p
          className="text-sm font-medium text-gray-800 flex-1 leading-snug cursor-pointer hover:underline"
          onClick={onEdit}
          style={{ textDecoration: task.status === 'done' ? 'line-through' : 'none', opacity: task.status === 'done' ? 0.6 : 1 }}
        >
          {task.title}
        </p>
        <button
          onClick={onDelete}
          className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0 text-gray-300 hover:text-red-400 hover:bg-red-50 transition-colors"
          title="Delete"
        >
          <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
        {/* Project label */}
        <span
          className="text-xs px-2 py-0.5 rounded-full font-medium"
          style={{ backgroundColor: '#e6f7fd', color: '#046596' }}
        >
          {task.project}
        </span>
        {/* Priority */}
        <span
          className="text-xs px-2 py-0.5 rounded-full font-medium"
          style={{ backgroundColor: pc.bg, color: pc.text }}
        >
          {task.priority}
        </span>
        {/* Due date */}
        {task.dueDate && (
          <span className="text-xs text-gray-400">
            Due {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        )}
      </div>

      {/* Notes */}
      {task.notes && (
        <p className="text-xs text-gray-400 mt-2 leading-relaxed line-clamp-2">{task.notes}</p>
      )}

      {/* Move to */}
      <div className="mt-3 pt-2.5 border-t border-gray-50 flex items-center gap-1">
        <span className="text-xs text-gray-300 mr-1">Move:</span>
        {statusOptions.filter(s => s !== task.status).map(s => (
          <button
            key={s}
            onClick={() => onStatusChange(task, s)}
            className="text-xs px-2 py-0.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
          >
            {statusLabels[s]}
          </button>
        ))}
      </div>
    </div>
  );
}
