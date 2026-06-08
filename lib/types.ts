export type TaskStatus = 'todo' | 'inprogress' | 'done';
export type TaskPriority = 'High' | 'Medium' | 'Low';
export type ProjectStatus = 'Active' | 'Planning' | 'On Hold' | 'Completed';

export interface Task {
  id: string;
  title: string;
  project: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  status: ProjectStatus;
  description: string;
  externalUrl?: string;
}

export interface EventTask {
  id: string;
  label: string;
  completed: boolean;
  dueDate?: string;
}

export interface MarketingEvent {
  id: string;
  name: string;
  dates: string;
  location: string;
  budget?: string;
  contract?: string;
  tasks: EventTask[];
}
