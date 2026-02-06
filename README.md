# Rad Room Planner

A Gaming Cafe Rewards Platform ("Arcade OS") built with React, TypeScript, and Supabase.

## Features

- **Customer Portal**: Dashboard, rewards store, achievements, leaderboards
- **Admin Panel**: Station management, billing, user management, IoT device control
- **Real-time Updates**: Live station status, session timers, coin balance updates
- **Rewards System**: Earn coins, unlock achievements, redeem rewards

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: TailwindCSS + shadcn/ui components
- **Backend**: Supabase (PostgreSQL + Auth + Realtime)
- **State Management**: TanStack React Query

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm run test
```

## Project Structure

```
src/
├── components/     # Reusable UI components
│   ├── ui/        # shadcn/ui primitives
│   └── landing/   # Landing page components
├── hooks/         # Custom React hooks
├── integrations/  # External service integrations
├── layouts/       # Page layouts (Customer, Admin)
├── lib/           # Utility functions
├── pages/         # Route components
│   ├── admin/     # Admin panel pages
│   └── app/       # Customer app pages
└── services/      # API and data services
```

## Deployment

This project is deployed on Vercel. Push to main branch triggers automatic deployment.

## Environment Variables

Create a `.env` file with:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```
