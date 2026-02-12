-- Migration: Add Data Validation Constraints
-- Date: 2026-02-11

-- Prevent negative coin balances
ALTER TABLE public.profiles 
ADD CONSTRAINT check_positive_coins 
CHECK (coin_balance >= 0);

-- Validate stock count (-1 means unlimited, 0+ means limited)
ALTER TABLE public.rewards 
ADD CONSTRAINT check_valid_stock 
CHECK (stock_count >= -1);

-- Validate positive coin costs
ALTER TABLE public.rewards 
ADD CONSTRAINT check_positive_cost 
CHECK (coin_cost > 0);

-- Validate positive XP
ALTER TABLE public.profiles 
ADD CONSTRAINT check_positive_xp 
CHECK (total_xp >= 0);

-- Validate non-negative playtime
ALTER TABLE public.profiles 
ADD CONSTRAINT check_positive_playtime 
CHECK (total_playtime_minutes >= 0);

-- Validate session amounts
ALTER TABLE public.sessions 
ADD CONSTRAINT check_non_negative_coins 
CHECK (coins_earned >= 0);

ALTER TABLE public.sessions 
ADD CONSTRAINT check_non_negative_bill 
CHECK (bill_amount >= 0);
