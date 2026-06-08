import { NextRequest, NextResponse } from 'next/server';
import { getTasks, saveTasks } from '@/lib/kv';
import { Task, TaskStatus, TaskPriority } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  const tasks = await getTasks();
  return NextResponse.json(tasks);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const tasks = await getTasks();
  const now = new Date().toISOString();
  const newTask: Task = {
    id: uuidv4(),
    title: body.title,
    project: body.project || 'General',
    status: (body.status as TaskStatus) || 'todo',
    priority: (body.priority as TaskPriority) || 'Medium',
    dueDate: body.dueDate || undefined,
    notes: body.notes || undefined,
    createdAt: now,
    updatedAt: now,
  };
  const updated = [...tasks, newTask];
  await saveTasks(updated);
  return NextResponse.json(newTask, { status: 201 });
}
