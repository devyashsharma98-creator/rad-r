-- Migration: Add Atomic Redemption Function
-- Date: 2026-02-11

-- Atomic redemption function for race condition safety
CREATE OR REPLACE FUNCTION redeem_reward_atomic(
  p_reward_id UUID,
  p_user_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_reward RECORD;
  v_profile RECORD;
  v_new_balance INTEGER;
  v_redemption_id UUID;
BEGIN
  -- Lock reward row to prevent race conditions
  SELECT * INTO v_reward 
  FROM public.rewards 
  WHERE id = p_reward_id 
  FOR UPDATE;
  
  -- Check if reward exists and is enabled
  IF v_reward IS NULL THEN
    RETURN jsonb_build_object(
      'success', false, 
      'error', 'Reward not found',
      'code', 'REWARD_NOT_FOUND'
    );
  END IF;
  
  IF NOT v_reward.is_enabled THEN
    RETURN jsonb_build_object(
      'success', false, 
      'error', 'Reward is not available',
      'code', 'REWARD_NOT_FOUND'
    );
  END IF;
  
  -- Check stock availability
  IF v_reward.stock_count = 0 THEN
    RETURN jsonb_build_object(
      'success', false, 
      'error', 'Reward is out of stock',
      'code', 'OUT_OF_STOCK'
    );
  END IF;
  
  -- Get user profile and lock
  SELECT * INTO v_profile 
  FROM public.profiles 
  WHERE user_id = p_user_id 
  FOR UPDATE;
  
  IF v_profile IS NULL THEN
    RETURN jsonb_build_object(
      'success', false, 
      'error', 'User profile not found',
      'code', 'DATABASE_ERROR'
    );
  END IF;
  
  -- Check coin balance
  IF v_profile.coin_balance < v_reward.coin_cost THEN
    RETURN jsonb_build_object(
      'success', false, 
      'error', format('Insufficient coins. Need %s more.', 
        v_reward.coin_cost - v_profile.coin_balance),
      'code', 'INSUFFICIENT_COINS'
    );
  END IF;
  
  -- Calculate new balance
  v_new_balance := v_profile.coin_balance - v_reward.coin_cost;
  
  -- Update user profile (deduct coins)
  UPDATE public.profiles 
  SET coin_balance = v_new_balance,
      updated_at = now()
  WHERE user_id = p_user_id;
  
  -- Decrement stock (if not unlimited)
  IF v_reward.stock_count > 0 THEN
    UPDATE public.rewards 
    SET stock_count = stock_count - 1,
        updated_at = now()
    WHERE id = p_reward_id;
  END IF;
  
  -- Create redemption record
  INSERT INTO public.redemptions (
    user_id, 
    reward_id, 
    status,
    created_at
  ) VALUES (
    p_user_id, 
    p_reward_id, 
    'pending',
    now()
  )
  RETURNING id INTO v_redemption_id;
  
  -- Record transaction
  INSERT INTO public.transactions (
    user_id,
    type,
    amount,
    balance_after,
    reference_type,
    reference_id,
    description,
    created_at
  ) VALUES (
    p_user_id,
    'spend',
    -v_reward.coin_cost,
    v_new_balance,
    'redemption',
    v_redemption_id,
    format('Redeemed %s for %s coins', v_reward.name, v_reward.coin_cost),
    now()
  );
  
  RETURN jsonb_build_object(
    'success', true, 
    'redemption_id', v_redemption_id,
    'new_balance', v_new_balance
  );
  
EXCEPTION
  WHEN OTHERS THEN
    RETURN jsonb_build_object(
      'success', false, 
      'error', SQLERRM,
      'code', 'DATABASE_ERROR'
    );
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION redeem_reward_atomic(UUID, UUID) TO authenticated;
