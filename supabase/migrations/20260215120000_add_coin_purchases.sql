-- Create coin purchases table for tracking purchase requests
CREATE TABLE IF NOT EXISTS public.coin_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  amount INTEGER NOT NULL,
  coins_to_add INTEGER NOT NULL,
  payment_method TEXT NOT NULL,
  payment_reference TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  approved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  approved_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.coin_purchases ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own coin purchases" ON public.coin_purchases
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create coin purchases" ON public.coin_purchases
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Staff can view all coin purchases" ON public.coin_purchases
  FOR SELECT USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can update coin purchases" ON public.coin_purchases
  FOR UPDATE USING (public.is_staff_or_admin(auth.uid()));

-- Create index for faster queries
CREATE INDEX idx_coin_purchases_user_id ON public.coin_purchases(user_id);
CREATE INDEX idx_coin_purchases_status ON public.coin_purchases(status);
CREATE INDEX idx_coin_purchases_created_at ON public.coin_purchases(created_at DESC);

-- Function to approve coin purchase
CREATE OR REPLACE FUNCTION public.approve_coin_purchase(
  purchase_id UUID,
  approver_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_coins_to_add INTEGER;
  v_current_balance INTEGER;
  v_new_balance INTEGER;
BEGIN
  -- Get purchase details
  SELECT user_id, coins_to_add
  INTO v_user_id, v_coins_to_add
  FROM coin_purchases
  WHERE id = purchase_id AND status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Purchase not found or already processed';
  END IF;

  -- Get current balance
  SELECT coin_balance INTO v_current_balance
  FROM profiles
  WHERE user_id = v_user_id;

  v_new_balance := v_current_balance + v_coins_to_add;

  -- Update purchase status
  UPDATE coin_purchases
  SET
    status = 'approved',
    approved_by = approver_id,
    approved_at = now(),
    updated_at = now()
  WHERE id = purchase_id;

  -- Update user balance
  UPDATE profiles
  SET
    coin_balance = v_new_balance,
    updated_at = now()
  WHERE user_id = v_user_id;

  -- Create transaction record
  INSERT INTO transactions (
    user_id,
    type,
    amount,
    balance_after,
    reference_type,
    reference_id,
    description,
    created_by
  ) VALUES (
    v_user_id,
    'bonus',
    v_coins_to_add,
    v_new_balance,
    'coin_purchase',
    purchase_id,
    'Coin purchase approved',
    approver_id
  );
END;
$$;
