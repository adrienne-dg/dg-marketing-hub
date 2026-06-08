import { NextRequest, NextResponse } from 'next/server';
import { getEventTaskState, saveEventTaskState } from '@/lib/kv';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string; taskId: string } }
) {
  const { completed } = await req.json();
  const state = await getEventTaskState();
  if (!state[params.id]) state[params.id] = {};
  state[params.id][params.taskId] = completed;
  await saveEventTaskState(state);
  return NextResponse.json({ ok: true });
}
