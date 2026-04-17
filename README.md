# Rad Room Planner

Gaming cafe rewards platform ("Arcade OS") built with React, TypeScript, Vite, and Appwrite.

## Features

- Customer portal with dashboard, rewards, missions, bookings, and pre-registration flows
- Admin panel for stations, billing, users, redemptions, and coin purchase approvals
- Real-time updates for bookings, sessions, coin purchases, and profile balance changes
- Appwrite-backed auth, database access, and subscriptions through a single frontend service layer

## Tech Stack

- Frontend: React 18, TypeScript, Vite
- UI: Tailwind CSS, shadcn/ui
- Backend: Appwrite Account, Databases, Teams, and Realtime
- Data fetching: TanStack React Query plus Appwrite realtime listeners where needed

## Frontend To Appwrite Flow

The app talks to Appwrite through two layers:

1. `src/integrations/appwrite/`
   - `client.ts` initializes the Appwrite Web SDK client with `VITE_APPWRITE_ENDPOINT` and `VITE_APPWRITE_PROJECT_ID`.
   - `authService.ts` wraps Appwrite `Account` APIs for sign in, sign up, sign out, password reset, and auth state notifications.
   - `database.ts` wraps Appwrite `Databases` APIs and shared query helpers.
   - `types.ts` centralizes the database ID, collection IDs, team IDs, and shared document types.
2. `src/services/`
   - Domain services translate UI actions into Appwrite document reads, writes, and realtime subscriptions.
   - Layouts, pages, and hooks consume the service layer instead of talking to the backend directly.

That separation keeps frontend components focused on UI while the Appwrite contract stays in one place.

## Environment Setup

Install dependencies:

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

Required Appwrite values:

- `VITE_APPWRITE_ENDPOINT`
- `VITE_APPWRITE_PROJECT_ID`
- `VITE_APPWRITE_DATABASE_ID`
- Collection IDs for every collection listed in `.env.example`
- Optional team IDs for `admins`, `staff`, and `customers`

## Local Development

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
|-- integrations/    # Appwrite SDK setup and typed wrappers
|-- layouts/         # Page layouts (Customer, Admin)
|-- lib/             # Utility functions
|-- pages/           # Route components
|   |-- admin/       # Admin panel pages
|   `-- app/         # Customer app pages
`-- services/        # Domain services built on Appwrite
```

## Deployment

Deployed on Vercel. Pushing to `main` triggers deployment.
