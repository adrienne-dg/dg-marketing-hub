export const dynamic = 'force-dynamic';
import { SEED_PROJECTS } from '@/lib/seed';
import { getTasks } from '@/lib/kv';
import Link from 'next/link';
import { ProjectStatus } from '@/lib/types';

export default async function ProjectsPage() {
  const tasks = await getTasks();

  const projects = SEED_PROJECTS.map(p => ({
    ...p,
    taskCount: tasks.filter(t => t.project === p.name).length,
    openTaskCount: tasks.filter(t => t.project === p.name && t.status !== 'done').length,
    lastUpdated: tasks
      .filter(t => t.project === p.name)
      .reduce((latest, t) => {
        return new Date(t.updatedAt) > new Date(latest) ? t.updatedAt : latest;
      }, ''),
  }));

  const grouped: Record<string, typeof projects> = {
    Active: projects.filter(p => p.status === 'Active'),
    Planning: projects.filter(p => p.status === 'Planning'),
    'On Hold': projects.filter(p => p.status === 'On Hold'),
    Completed: projects.filter(p => p.status === 'Completed'),
  };

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ color: '#0e2340' }}>Projects</h1>
        <p className="text-sm text-gray-500 mt-1">{SEED_PROJECTS.length} projects total</p>
      </div>

      {Object.entries(grouped).map(([status, items]) => {
        if (items.length === 0) return null;
        return (
          <div key={status} className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <StatusDot status={status as ProjectStatus} />
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">{status}</h2>
              <span className="text-xs text-gray-400">({items.length})</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {items.map(project => (
                <div
                  key={project.id}
                  className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:border-gray-200 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="font-semibold text-gray-800 leading-tight">{project.name}</h3>
                    <StatusBadge status={project.status} />
                  </div>
                  <p className="text-sm text-gray-500 leading-relaxed mb-4">{project.description}</p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-gray-400">
                        {project.openTaskCount > 0
                          ? <><span className="font-semibold" style={{ color: '#0088c8' }}>{project.openTaskCount}</span> open tasks</>
                          : <span className="text-gray-400">No open tasks</span>
                        }
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {project.externalUrl && (
                        <a
                          href={project.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-medium flex items-center gap-1 transition-colors"
                          style={{ color: '#0088c8' }}
                          title="Open external dashboard"
                        >
                          <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                          Dashboard
                        </a>
                      )}
                      {project.openTaskCount > 0 && (
                        <Link
                          href={`/tasks?project=${encodeURIComponent(project.name)}`}
                          className="text-xs font-medium transition-colors"
                          style={{ color: '#046596' }}
                        >
                          View tasks
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function StatusDot({ status }: { status: ProjectStatus }) {
  const colors: Record<ProjectStatus, string> = {
    Active: '#16a34a',
    Planning: '#d97706',
    'On Hold': '#ef4444',
    Completed: '#6b7280',
  };
  return (
    <span
      className="inline-block w-2 h-2 rounded-full"
      style={{ backgroundColor: colors[status] }}
    />
  );
}

function StatusBadge({ status }: { status: ProjectStatus }) {
  const colors: Record<ProjectStatus, { bg: string; text: string }> = {
    Active: { bg: '#dcfce7', text: '#16a34a' },
    Planning: { bg: '#fef3c7', text: '#d97706' },
    'On Hold': { bg: '#fee2e2', text: '#ef4444' },
    Completed: { bg: '#f3f4f6', text: '#6b7280' },
  };
  const c = colors[status] || colors.Planning;
  return (
    <span
      className="text-xs font-medium px-2.5 py-0.5 rounded-full flex-shrink-0"
      style={{ backgroundColor: c.bg, color: c.text }}
    >
      {status}
    </span>
  );
}
