export const dynamic = 'force-dynamic';
import { getTasks, getEvents } from '@/lib/kv';
import { SEED_PROJECTS } from '@/lib/seed';
import Link from 'next/link';

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function daysUntil(dateStr: string) {
  const now = new Date();
  const d = new Date(dateStr);
  const diff = Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

function isWithinDays(dateStr: string, days: number) {
  const d = daysUntil(dateStr);
  return d >= 0 && d <= days;
}

export default async function OverviewPage() {
  const [tasks, events] = await Promise.all([getTasks(), getEvents()]);

  const activeProjects = SEED_PROJECTS.filter(p => p.status === 'Active' || p.status === 'Planning').length;
  const openTasks = tasks.filter(t => t.status !== 'done').length;

  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const completedThisWeek = tasks.filter(
    t => t.status === 'done' && new Date(t.updatedAt) >= oneWeekAgo
  ).length;

  // Upcoming events in next 30 days (events with parseable start dates)
  const upcomingEvents = events.filter(e => {
    const match = e.dates.match(/(\w+ \d+)/);
    if (!match) return false;
    const year = e.dates.match(/\d{4}/)?.[0] || '2026';
    const testDate = new Date(`${match[1]}, ${year}`);
    return !isNaN(testDate.getTime()) && isWithinDays(testDate.toISOString(), 30);
  });

  // 3 most urgent open tasks by due date
  const urgentTasks = tasks
    .filter(t => t.status !== 'done' && t.dueDate)
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 3);

  // If fewer than 3, add non-dated high priority tasks
  if (urgentTasks.length < 3) {
    const highPrio = tasks
      .filter(t => t.status !== 'done' && !t.dueDate && t.priority === 'High')
      .slice(0, 3 - urgentTasks.length);
    urgentTasks.push(...highPrio);
  }

  // Next upcoming event
  const nextEvent = events.find(e => {
    const match = e.dates.match(/(\w+ \d+)/);
    if (!match) return false;
    const year = e.dates.match(/\d{4}/)?.[0] || '2026';
    const d = new Date(`${match[1]}, ${year}`);
    return !isNaN(d.getTime()) && d > new Date();
  });

  const reconcileProject = SEED_PROJECTS.find(p => p.id === 'proj-reconcile');

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ color: '#0e2340' }}>Overview</h1>
        <p className="text-sm text-gray-500 mt-1">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <SummaryCard
          label="Active Projects"
          value={activeProjects}
          color="#0088c8"
          icon={
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
          }
        />
        <SummaryCard
          label="Open Tasks"
          value={openTasks}
          color="#046596"
          icon={
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
        <SummaryCard
          label="Completed This Week"
          value={completedThisWeek}
          color="#263a7e"
          icon={
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <SummaryCard
          label="Upcoming Events"
          value={upcomingEvents.length}
          color="#0e2340"
          icon={
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* What's on now */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-semibold mb-4 flex items-center gap-2" style={{ color: '#0e2340' }}>
            <span
              className="inline-block w-2 h-2 rounded-full"
              style={{ backgroundColor: '#0088c8' }}
            />
            What&apos;s on now
          </h2>
          {urgentTasks.length === 0 ? (
            <p className="text-sm text-gray-400">No urgent tasks right now.</p>
          ) : (
            <div className="space-y-3">
              {urgentTasks.map(task => (
                <div key={task.id} className="flex items-start gap-3">
                  <div
                    className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0"
                    style={{ backgroundColor: task.priority === 'High' ? '#ef4444' : task.priority === 'Medium' ? '#f59e0b' : '#6b7280' }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 leading-tight">{task.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-gray-400">{task.project}</span>
                      {task.dueDate && (
                        <>
                          <span className="text-xs text-gray-300">-</span>
                          <span className="text-xs" style={{ color: '#046596' }}>Due {formatDate(task.dueDate)}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <PriorityBadge priority={task.priority} />
                </div>
              ))}
            </div>
          )}
          <Link
            href="/tasks"
            className="inline-block mt-4 text-xs font-medium transition-colors"
            style={{ color: '#0088c8' }}
          >
            View all tasks
          </Link>
        </div>

        {/* Next Event */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-semibold mb-4 flex items-center gap-2" style={{ color: '#0e2340' }}>
            <span
              className="inline-block w-2 h-2 rounded-full"
              style={{ backgroundColor: '#263a7e' }}
            />
            Next upcoming event
          </h2>
          {nextEvent ? (
            <div>
              <p className="font-semibold text-gray-800">{nextEvent.name}</p>
              <p className="text-sm text-gray-500 mt-1">{nextEvent.dates}</p>
              <p className="text-sm text-gray-500">{nextEvent.location}</p>
              {nextEvent.budget && (
                <p className="text-sm mt-1" style={{ color: '#046596' }}>Budget: {nextEvent.budget}</p>
              )}
              {nextEvent.tasks.length > 0 && (
                <p className="text-xs text-gray-400 mt-2">
                  {nextEvent.tasks.filter(t => !t.completed).length} tasks remaining
                </p>
              )}
              <Link
                href="/events"
                className="inline-block mt-3 text-xs font-medium"
                style={{ color: '#0088c8' }}
              >
                View event details
              </Link>
            </div>
          ) : (
            <p className="text-sm text-gray-400">No upcoming events in the next 30 days.</p>
          )}
        </div>

        {/* Reconcile Project */}
        {reconcileProject && (
          <div
            className="lg:col-span-2 rounded-2xl border p-6 shadow-sm"
            style={{ backgroundColor: '#e6f7fd', borderColor: '#bae8f7' }}
          >
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="font-semibold" style={{ color: '#0e2340' }}>
                    {reconcileProject.name}
                  </h2>
                  <StatusBadge status={reconcileProject.status} />
                </div>
                <p className="text-sm text-gray-600">{reconcileProject.description}</p>
              </div>
              {reconcileProject.externalUrl && (
                <a
                  href={reconcileProject.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white flex-shrink-0 transition-opacity hover:opacity-90"
                  style={{ backgroundColor: '#0088c8' }}
                >
                  View full dashboard
                  <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryCard({ label, value, color, icon }: {
  label: string;
  value: number;
  color: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</p>
          <p className="text-3xl font-bold mt-1" style={{ color }}>{value}</p>
        </div>
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${color}15`, color }}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  const colors: Record<string, { bg: string; text: string }> = {
    High: { bg: '#fee2e2', text: '#ef4444' },
    Medium: { bg: '#fef3c7', text: '#d97706' },
    Low: { bg: '#f3f4f6', text: '#6b7280' },
  };
  const c = colors[priority] || colors.Low;
  return (
    <span
      className="text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0"
      style={{ backgroundColor: c.bg, color: c.text }}
    >
      {priority}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, { bg: string; text: string }> = {
    Active: { bg: '#dcfce7', text: '#16a34a' },
    Planning: { bg: '#fef3c7', text: '#d97706' },
    'On Hold': { bg: '#fee2e2', text: '#ef4444' },
    Completed: { bg: '#f3f4f6', text: '#6b7280' },
  };
  const c = colors[status] || colors.Planning;
  return (
    <span
      className="text-xs font-medium px-2 py-0.5 rounded-full"
      style={{ backgroundColor: c.bg, color: c.text }}
    >
      {status}
    </span>
  );
}
