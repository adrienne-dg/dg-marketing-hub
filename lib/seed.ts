import { Project, Task, MarketingEvent } from './types';
import { v4 as uuidv4 } from 'uuid';

export const SEED_PROJECTS: Project[] = [
  {
    id: 'proj-reconcile',
    name: 'Datagate Reconcile GTM',
    status: 'Active',
    description: 'Go-to-market for Datagate Reconcile, a revenue assurance product. Beta release Sep/Oct 2026.',
    externalUrl: 'https://cobalt-project-tracker-f0ejmb3bo-dg-marketing.vercel.app/',
  },
  {
    id: 'proj-kpi',
    name: 'KPI Dashboard',
    status: 'Active',
    description: 'Marketing performance dashboard tracking demos, funnel, and paid search.',
  },
  {
    id: 'proj-events',
    name: 'Events Management',
    status: 'Active',
    description: 'Planning and logistics for FY27 trade shows.',
  },
  {
    id: 'proj-podcast',
    name: 'Podcast Tracker',
    status: 'Active',
    description: 'Tracking episode production, snippets, captions, and posting status. (Managed in Claude Cowork)',
  },
  {
    id: 'proj-blog',
    name: 'Blog Tracker',
    status: 'Active',
    description: 'Content calendar and blog post tracking. (Managed in Claude Cowork)',
  },
  {
    id: 'proj-website',
    name: 'Website Redesign',
    status: 'Planning',
    description: 'Assessment and redesign of datagate-i.com.',
  },
  {
    id: 'proj-content',
    name: 'Blog/Content Calendar',
    status: 'Planning',
    description: 'Building a proper content calendar system.',
  },
];

const now = new Date().toISOString();

export const SEED_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Follow up on Liston call action items',
    project: 'General',
    status: 'todo',
    priority: 'High',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'task-2',
    title: 'Add Navigate 26 event tasks',
    project: 'Events Management',
    status: 'todo',
    priority: 'Medium',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'task-3',
    title: 'Add Crexendo UGM event tasks',
    project: 'Events Management',
    status: 'todo',
    priority: 'Medium',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'task-4',
    title: 'Complete stand graphic design for IT Nation ANZ',
    project: 'Events Management',
    status: 'todo',
    priority: 'High',
    dueDate: '2026-07-25',
    createdAt: now,
    updatedAt: now,
  },
];

export const SEED_EVENTS: MarketingEvent[] = [
  {
    id: 'evt-itn-anz',
    name: 'IT Nation Connect ANZ 2026',
    dates: 'August 26-28, 2026',
    location: 'Hilton Sydney, Sydney, Australia',
    budget: '$24,080 AUD',
    tasks: [
      { id: 'etask-1', label: 'Purchase lead capture license (Cvent portal)', completed: false },
      { id: 'etask-2', label: 'Upload company logo to exhibitor portal', completed: false },
      { id: 'etask-3', label: 'Provide company description in exhibitor portal', completed: false },
      { id: 'etask-4', label: 'Register Mark Loveys as attendee', completed: false },
      { id: 'etask-5', label: 'Register Liston Pinto as attendee', completed: false },
      { id: 'etask-6', label: 'Remind Mark + Liston to book hotel rooms', completed: false },
      { id: 'etask-7', label: 'Design stand graphic (1954mm x 2400mm)', completed: false, dueDate: 'July 30' },
      { id: 'etask-8', label: 'Complete AV order form', completed: false, dueDate: 'July 30' },
      { id: 'etask-9', label: 'Complete graphics layout plan', completed: false, dueDate: 'July 30' },
      { id: 'etask-10', label: 'Send forms to Brad Booth', completed: false, dueDate: 'July 30' },
    ],
  },
  {
    id: 'evt-navigate',
    name: 'Navigate 26',
    dates: 'September 8-11, 2026',
    location: 'Fairmont Scottsdale Princess, Scottsdale, AZ',
    budget: '$21,652',
    tasks: [],
  },
  {
    id: 'evt-crexendo',
    name: 'Crexendo UGM',
    dates: 'October 26-29, 2026',
    location: 'Austin, TX',
    budget: '$19,612',
    tasks: [],
  },
  {
    id: 'evt-itexpo',
    name: 'ITExpo 2027',
    dates: 'TBD',
    location: 'TBD',
    contract: 'Signed June 5, 2026',
    tasks: [],
  },
];
