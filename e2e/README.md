# E2E Testing Guide For Rad Room Planner

This directory contains Playwright end-to-end tests that verify customer and admin flows stay in sync.

## Running Tests

```bash
npm run test:e2e
npm run test:e2e:ui
npm run test:e2e:debug
npx playwright test e2e/auth.spec.ts
```

## Coverage

- Authentication and protected route redirects
- Customer dashboard and navigation flows
- Admin dashboard and management flows
- Customer and admin synchronization behavior

## Demo Accounts

Use seeded Appwrite accounts for test runs:

- Customer: `demo@customer.arcade`
- Owner/Admin: `demo@owner.arcade`

## Environment Requirements

- Node.js 18+
- Appwrite project reachable from the browser
- Appwrite database and collections configured to match `.env.example`
- Demo accounts configured in Appwrite Auth
- Role documents created in the `user_roles` collection for customer and admin test users

## Troubleshooting

If tests fail on first run:

- Ensure the Vite dev server is not already using the target port
- Confirm Appwrite is accessible
- Confirm demo users and seed data exist

If tests time out:

- Increase the timeout in `playwright.config.ts`
- Check network connectivity to Appwrite

If selectors fail:

- Update tests to match the current UI copy and structure
