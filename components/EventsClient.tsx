'use client';
import { useState, useEffect, useCallback } from 'react';
import { MarketingEvent, EventTask } from '@/lib/types';

export default function EventsClient() {
  const [events, setEvents] = useState<MarketingEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [newTaskLabels, setNewTaskLabels] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});

  const fetchEvents = useCallback(async () => {
    const res = await fetch('/api/events');
    const data = await res.json();
    setEvents(data);
    setLoading(false);
    // Auto-expand first event
    if (data.length > 0) {
      setExpanded({ [data[0].id]: true });
    }
  }, []);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  function toggleExpand(id: string) {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  }

  async function toggleTask(event: MarketingEvent, task: EventTask) {
    const newCompleted = !task.completed;
    // Optimistic
    setEvents(prev => prev.map(e => {
      if (e.id !== event.id) return e;
      return {
        ...e,
        tasks: e.tasks.map(t => t.id === task.id ? { ...t, completed: newCompleted } : t),
      };
    }));
    await fetch(`/api/events/${event.id}/tasks/${task.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: newCompleted }),
    });
  }

  async function addEventTask(eventId: string) {
    const label = newTaskLabels[eventId]?.trim();
    if (!label) return;
    setSaving(prev => ({ ...prev, [eventId]: true }));

    // For now, just add locally (events are seed data managed by Billbo)
    // This adds a local optimistic update
    const newTask: EventTask = {
      id: `etask-local-${Date.now()}`,
      label,
      completed: false,
    };
    setEvents(prev => prev.map(e =>
      e.id === eventId ? { ...e, tasks: [...e.tasks, newTask] } : e
    ));
    setNewTaskLabels(prev => ({ ...prev, [eventId]: '' }));
    setSaving(prev => ({ ...prev, [eventId]: false }));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400 text-sm">Loading events...</div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ color: '#0e2340' }}>Events</h1>
        <p className="text-sm text-gray-500 mt-1">Upcoming trade shows and conferences</p>
      </div>

      <div className="space-y-4">
        {events.map(event => {
          const completedCount = event.tasks.filter(t => t.completed).length;
          const totalCount = event.tasks.length;
          const isExpanded = expanded[event.id];
          const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

          return (
            <div
              key={event.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
            >
              {/* Event header */}
              <button
                onClick={() => toggleExpand(event.id)}
                className="w-full text-left px-6 py-5 flex items-start justify-between gap-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-semibold text-gray-800">{event.name}</h2>
                    {event.contract && (
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ backgroundColor: '#dcfce7', color: '#16a34a' }}
                      >
                        Contract signed
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5">
                    <span className="text-sm text-gray-500 flex items-center gap-1.5">
                      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {event.dates}
                    </span>
                    {event.location && event.location !== 'TBD' && (
                      <span className="text-sm text-gray-500 flex items-center gap-1.5">
                        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {event.location}
                      </span>
                    )}
                    {event.budget && (
                      <span className="text-sm font-medium" style={{ color: '#046596' }}>
                        {event.budget}
                      </span>
                    )}
                  </div>
                  {/* Progress bar */}
                  {totalCount > 0 && (
                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${progress}%`,
                            backgroundColor: progress === 100 ? '#16a34a' : '#0088c8',
                          }}
                        />
                      </div>
                      <span className="text-xs text-gray-400 flex-shrink-0">
                        {completedCount}/{totalCount}
                      </span>
                    </div>
                  )}
                </div>
                <svg
                  width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                  className="flex-shrink-0 mt-0.5 text-gray-400 transition-transform"
                  style={{ transform: isExpanded ? 'rotate(180deg)' : 'none' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Expanded task list */}
              {isExpanded && (
                <div className="px-6 pb-5 border-t border-gray-50">
                  {totalCount === 0 && (
                    <p className="text-sm text-gray-400 py-3">No tasks yet for this event.</p>
                  )}
                  {event.tasks.length > 0 && (
                    <div className="py-3 space-y-2">
                      {event.tasks.map(task => (
                        <label
                          key={task.id}
                          className="flex items-start gap-3 py-1.5 cursor-pointer group"
                        >
                          <div className="relative mt-0.5 flex-shrink-0">
                            <input
                              type="checkbox"
                              checked={task.completed}
                              onChange={() => toggleTask(event, task)}
                              className="sr-only"
                            />
                            <div
                              className="w-4 h-4 rounded border-2 flex items-center justify-center transition-all"
                              style={{
                                backgroundColor: task.completed ? '#0088c8' : 'white',
                                borderColor: task.completed ? '#0088c8' : '#d1d5db',
                              }}
                            >
                              {task.completed && (
                                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                                  <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              )}
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <span
                              className="text-sm text-gray-700 leading-tight"
                              style={{
                                textDecoration: task.completed ? 'line-through' : 'none',
                                opacity: task.completed ? 0.5 : 1,
                              }}
                            >
                              {task.label}
                            </span>
                            {task.dueDate && !task.completed && (
                              <span className="text-xs text-orange-500 ml-2">
                                Due {task.dueDate}
                              </span>
                            )}
                          </div>
                        </label>
                      ))}
                    </div>
                  )}

                  {/* Add task input */}
                  <div className="flex items-center gap-2 pt-2 mt-1 border-t border-gray-50">
                    <input
                      type="text"
                      value={newTaskLabels[event.id] || ''}
                      onChange={e => setNewTaskLabels(prev => ({ ...prev, [event.id]: e.target.value }))}
                      placeholder="Add a task..."
                      onKeyDown={e => { if (e.key === 'Enter') addEventTask(event.id); }}
                      className="flex-1 text-sm px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition"
                    />
                    <button
                      onClick={() => addEventTask(event.id)}
                      disabled={saving[event.id] || !newTaskLabels[event.id]?.trim()}
                      className="px-3 py-2 rounded-xl text-sm font-medium text-white transition-opacity flex-shrink-0"
                      style={{ backgroundColor: '#0088c8', opacity: !newTaskLabels[event.id]?.trim() ? 0.5 : 1 }}
                    >
                      Add
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
