# Rad Room Planner

Gaming cafe rewards platform ("Arcade OS") built with React + TypeScript + Supabase.

## Features

- Customer portal: dashboard, rewards store, achievements, leaderboards
- Admin panel: stations, billing, users, IoT device control
- Real-time updates: station status, session timers, balance updates
- Rewards system: earn coins, redeem rewards

## Tech Stack

- Frontend: React 18, TypeScript, Vite
- UI: TailwindCSS, shadcn/ui
- Backend: Supabase (Postgres, Auth, Realtime)
- Data fetching: TanStack React Query

## Getting Started

```bash
npm install
```

Create `.env.local` from `.env.example`:

```bash
# macOS/Linux
cp .env.example .env.local

# Windows PowerShell
Copy-Item .env.example .env.local
```

Run the dev server:

```bash
npm run dev
```

## Scripts

```bash
npm run lint
npm run test
npm run test:e2e
npm run build
npm run preview
```

## Project Structure

```text
src/
|-- components/      # Reusable UI components
|   |-- ui/          # shadcn/ui primitives
|   `-- landing/     # Landing page components
|-- hooks/           # Custom React hooks
|-- integrations/    # External service integrations
|-- layouts/         # Page layouts (Customer, Admin)
|-- lib/             # Utility functions
|-- pages/           # Route components
|   |-- admin/       # Admin panel pages
|   `-- app/         # Customer app pages
`-- services/        # API and data services
```

## Environment Variables

Set these in `.env.local` (see `.env.example`):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

## Deployment

Deployed on Vercel. Pushing to `main` triggers deployment.