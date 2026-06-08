import { NextRequest, NextResponse } from 'next/server';
import { getTasks, saveTasks } from '@/lib/kv';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const tasks = await getTasks();
  const idx = tasks.findIndex(t => t.id === params.id);
  if (idx === -1) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  const updated = {
    ...tasks[idx],
    ...body,
    id: params.id,
    updatedAt: new Date().toISOString(),
  };
  tasks[idx] = updated;
  await saveTasks(tasks);
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const tasks = await getTasks();
  const filtered = tasks.filter(t => t.id !== params.id);
  await saveTasks(filtered);
  return NextResponse.json({ ok: true });
}
