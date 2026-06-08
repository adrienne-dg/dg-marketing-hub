import { Suspense } from 'react';
import TasksClient from '@/components/TasksClient';

export default function TasksPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64"><span className="text-gray-400 text-sm">Loading...</span></div>}>
      <TasksClient />
    </Suspense>
  );
}
