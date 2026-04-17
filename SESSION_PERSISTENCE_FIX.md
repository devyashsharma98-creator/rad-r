# Session Persistence And Profile Loading

## Problem

- Users saw slow profile loading after refresh
- Temporary network issues could leave the dashboard without profile data
- The frontend needed a cleaner Appwrite-aware auth and profile sync path

## Current Approach

The customer layout now handles persistence through Appwrite session cookies plus a local profile cache.

### Auth

- `authService.getCurrentUser()` reads the current Appwrite account session
- `authService.subscribe()` lets layouts react to sign in and sign out without direct backend calls in each page
- `authService.signOut()` clears the current Appwrite session and notifies subscribers

### Profile Loading

1. Check localStorage for a recent cached profile
2. Render cached data immediately when it matches the active user
3. Fetch the latest profile from the Appwrite `profiles` collection
4. Refresh the cache with the latest document

### Sync

- `CustomerLayout` subscribes to Appwrite realtime events for the `profiles` collection
- Coin balance changes also dispatch `profile:coin-balance-updated` so UI state updates immediately after approval and redemption flows
- Cache entries are cleared on sign out to avoid cross-user leakage

## Benefits

- Faster reloads because cached profile data can render immediately
- Better resilience when the network is temporarily slow
- A single Appwrite-backed auth flow for both customer and admin layouts
- Realtime balance and profile synchronization without polling

## Main File

- `src/layouts/CustomerLayout.tsx`
  - session bootstrap
  - cached profile restore
  - Appwrite realtime subscription
  - logout cleanup
