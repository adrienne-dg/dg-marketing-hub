# Datagate Marketing Hub

Internal marketing project management dashboard for Datagate Innovation.

## Features

- **Overview** - Summary cards, urgent tasks, Reconcile project link, next event
- **Projects** - All marketing projects with status and task counts
- **Tasks** - Kanban board (To Do / In Progress / Done) with drag-and-drop, full CRUD
- **Events** - Trade show calendar with expandable task checklists

## Tech Stack

- Next.js 14 (App Router)
- TypeScript + Tailwind CSS
- Vercel KV for data persistence (graceful fallback to seed data)
- Cookie-based auth middleware

## Setup

### Deploy to Vercel

1. Import this repo in the [Vercel Dashboard](https://vercel.com/new)
2. Select the `adrienne-dg/dg-marketing-hub` repository
3. Deploy (no env vars needed for basic functionality)

### Connect Vercel KV (for persistent task storage)

1. In your Vercel project dashboard, go to **Storage**
2. Click **Create Database** and choose **KV** (powered by Upstash)
3. Follow the prompts to create and connect the KV store
4. Vercel will automatically add the required env vars (`KV_REST_API_URL`, `KV_REST_API_TOKEN`)
5. Redeploy the project

Without KV, the app works fine but tasks reset on each deployment.

## Local Development

```bash
npm install
npm run dev
```

Visit http://localhost:3000 and enter password: `voip`

## Auth

- Password: `voip`
- Cookie: `workspace_auth=1` (30-day expiry)
