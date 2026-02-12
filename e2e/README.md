# E2E Testing Guide for Rad Room Planner

This directory contains comprehensive Playwright E2E tests to verify that customer and admin functionality are in sync.

## Test Structure

```
e2e/
├── auth.spec.ts           # Authentication flows
├── customer-flow.spec.ts  # Customer-facing features
├── admin-flow.spec.ts     # Admin-facing features
└── integration.spec.ts    # Customer-Admin flow synchronization
```

## Running Tests

```bash
# Run all E2E tests
npm run test:e2e

# Run tests with UI mode (for debugging)
npm run test:e2e:ui

# Run specific test file
npx playwright test e2e/auth.spec.ts

# Run tests in debug mode
npm run test:e2e:debug

# Run tests with HTML report
npx playwright test --reporter=html
```

## Test Coverage

### Authentication (auth.spec.ts)
- ✅ Customer login with demo account
- ✅ Admin login with demo account
- ✅ Protected routes redirect to login
- ✅ Customer cannot access admin routes
- ✅ Logout functionality

### Customer Flows (customer-flow.spec.ts)
- ✅ Dashboard displays Player HUD
- ✅ Active session widget
- ✅ Daily missions display
- ✅ Streak banner
- ✅ Quick actions accessibility
- ✅ Navigation to all customer pages
- ✅ Rewards catalog display
- ✅ Achievement page
- ✅ Leaderboard view
- ✅ History page

### Admin Flows (admin-flow.spec.ts)
- ✅ Control room KPIs
- ✅ Live station grid
- ✅ Revenue chart
- ✅ Pending redemptions queue
- ✅ Station management
- ✅ Billing management
- ✅ User management
- ✅ Rewards management
- ✅ Redemptions queue
- ✅ Device management
- ✅ Settings page

### Integration Tests (integration.spec.ts)
- ✅ Session flow between admin and customer
- ✅ Rewards catalog consistency
- ✅ Redemption flow synchronization
- ✅ Billing information sync
- ✅ User profile data consistency
- ✅ Real-time updates

## Demo Accounts

Use these accounts for testing:

**Customer Account:**
- Email: `demo@customer.arcade`
- Password: `demo123`

**Admin/Owner Account:**
- Email: `demo@owner.arcade`
- Password: `demo123`

## Configuration

Tests are configured in `playwright.config.ts`:
- Base URL: `http://localhost:5173`
- Browser: Chromium
- Auto-starts dev server
- Screenshots on failure
- HTML report generation

## Environment Requirements

- Node.js 18+
- Supabase project running (local or remote)
- Demo accounts configured in Supabase Auth

## Troubleshooting

**Tests failing on first run:**
- Ensure dev server is not already running
- Check that Supabase is accessible
- Verify demo accounts exist in database

**Timeout errors:**
- Increase timeout in playwright.config.ts
- Check network connectivity to Supabase

**Element not found errors:**
- Tests use flexible selectors (text matching)
- UI may have changed - update selectors accordingly
