-- Migration: Add Performance Indexes
-- Date: 2026-02-11

-- Index for user redemption queries (used in customer dashboard)
CREATE INDEX IF NOT EXISTS idx_redemptions_user_status 
ON public.redemptions(user_id, status);

-- Index for transaction history (sorted by date)
CREATE INDEX IF NOT EXISTS idx_transactions_user_created 
ON public.transactions(user_id, created_at DESC);

-- Index for active session lookups
CREATE INDEX IF NOT EXISTS idx_sessions_user_status 
ON public.sessions(user_id, status);

-- Index for reward filtering by category
CREATE INDEX IF NOT EXISTS idx_rewards_category_enabled 
ON public.rewards(category, is_enabled);

-- Index for station status queries
CREATE INDEX IF NOT EXISTS idx_stations_status_available 
ON public.stations(status, is_available);

-- Index for pending bills lookup (admin billing page)
CREATE INDEX IF NOT EXISTS idx_bills_user_status 
ON public.bills(user_id, status);

-- Index for device station lookups
CREATE INDEX IF NOT EXISTS idx_devices_station_status 
ON public.devices(station_id, status);
