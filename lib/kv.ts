import { Task, MarketingEvent } from './types';
import { SEED_TASKS, SEED_EVENTS } from './seed';

// Check if KV env vars are set
function isKVAvailable(): boolean {
  return !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

async function getKV() {
  if (!isKVAvailable()) return null;
  const { kv } = await import('@vercel/kv');
  return kv;
}

// Tasks
export async function getTasks(): Promise<Task[]> {
  const kv = await getKV();
  if (!kv) return SEED_TASKS;
  try {
    const tasks = await kv.get<Task[]>('tasks');
    if (!tasks) {
      // First time: seed KV
      await kv.set('tasks', SEED_TASKS);
      return SEED_TASKS;
    }
    return tasks;
  } catch {
    return SEED_TASKS;
  }
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  const kv = await getKV();
  if (!kv) return;
  await kv.set('tasks', tasks);
}

// Events with task completion state
export async function getEventTaskState(): Promise<Record<string, Record<string, boolean>>> {
  const kv = await getKV();
  if (!kv) return {};
  try {
    const state = await kv.get<Record<string, Record<string, boolean>>>('event_tasks');
    return state || {};
  } catch {
    return {};
  }
}

export async function saveEventTaskState(state: Record<string, Record<string, boolean>>): Promise<void> {
  const kv = await getKV();
  if (!kv) return;
  await kv.set('event_tasks', state);
}

export async function getEvents(): Promise<MarketingEvent[]> {
  const state = await getEventTaskState();
  return SEED_EVENTS.map(event => ({
    ...event,
    tasks: event.tasks.map(task => ({
      ...task,
      completed: state[event.id]?.[task.id] ?? task.completed,
    })),
  }));
}
