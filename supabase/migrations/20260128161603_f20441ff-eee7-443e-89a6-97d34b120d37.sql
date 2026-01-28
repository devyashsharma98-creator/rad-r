-- Arcade OS Database Schema

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enums
CREATE TYPE public.app_role AS ENUM ('admin', 'staff', 'customer');
CREATE TYPE public.tier_level AS ENUM ('bronze', 'silver', 'gold', 'diamond');
CREATE TYPE public.session_status AS ENUM ('running', 'paused', 'completed');
CREATE TYPE public.station_status AS ENUM ('online', 'offline', 'maintenance');
CREATE TYPE public.device_status AS ENUM ('online', 'offline', 'pairing');
CREATE TYPE public.redemption_status AS ENUM ('pending', 'approved', 'rejected', 'fulfilled');
CREATE TYPE public.payment_status AS ENUM ('pending', 'paid', 'cancelled');
CREATE TYPE public.transaction_type AS ENUM ('earn', 'spend', 'bonus', 'adjustment');

-- Profiles table (linked to auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  username TEXT UNIQUE,
  display_name TEXT,
  avatar_url TEXT,
  tier tier_level DEFAULT 'bronze',
  total_xp INTEGER DEFAULT 0,
  coin_balance INTEGER DEFAULT 50, -- 50 coins signup bonus
  total_playtime_minutes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- User roles table (separate for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Stations table
CREATE TABLE public.stations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  station_number INTEGER NOT NULL UNIQUE,
  station_type TEXT DEFAULT 'PC', -- PC, PS, Xbox, etc.
  status station_status DEFAULT 'offline',
  current_session_id UUID,
  hourly_rate DECIMAL(10,2) DEFAULT 60.00,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Devices table (IoT)
CREATE TABLE public.devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_code TEXT UNIQUE NOT NULL,
  device_name TEXT,
  station_id UUID REFERENCES public.stations(id) ON DELETE SET NULL,
  status device_status DEFAULT 'offline',
  power_state BOOLEAN DEFAULT false,
  last_heartbeat TIMESTAMP WITH TIME ZONE,
  firmware_version TEXT,
  signal_strength INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Add device reference to stations
ALTER TABLE public.stations ADD COLUMN device_id UUID REFERENCES public.devices(id) ON DELETE SET NULL;

-- Gaming sessions table
CREATE TABLE public.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  station_id UUID REFERENCES public.stations(id) ON DELETE SET NULL NOT NULL,
  status session_status DEFAULT 'running',
  started_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  ended_at TIMESTAMP WITH TIME ZONE,
  paused_at TIMESTAMP WITH TIME ZONE,
  total_paused_minutes INTEGER DEFAULT 0,
  coins_earned INTEGER DEFAULT 0,
  bill_amount DECIMAL(10,2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Update stations to reference sessions
ALTER TABLE public.stations 
ADD CONSTRAINT fk_current_session 
FOREIGN KEY (current_session_id) 
REFERENCES public.sessions(id) ON DELETE SET NULL;

-- Rewards catalog table
CREATE TABLE public.rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT DEFAULT 'snacks', -- snacks, drinks, playtime, merch
  coin_cost INTEGER NOT NULL,
  stock_count INTEGER DEFAULT -1, -- -1 for unlimited
  image_url TEXT,
  is_popular BOOLEAN DEFAULT false,
  is_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Redemptions table
CREATE TABLE public.redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  reward_id UUID REFERENCES public.rewards(id) ON DELETE SET NULL NOT NULL,
  status redemption_status DEFAULT 'pending',
  approved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  approved_at TIMESTAMP WITH TIME ZONE,
  fulfilled_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Achievements table
CREATE TABLE public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  icon_name TEXT DEFAULT 'trophy',
  category TEXT DEFAULT 'easy', -- easy, weekly, legendary
  xp_reward INTEGER DEFAULT 10,
  coin_reward INTEGER DEFAULT 0,
  requirement_type TEXT NOT NULL, -- playtime, sessions, redemptions, referrals
  requirement_value INTEGER NOT NULL,
  is_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- User achievements (unlocked)
CREATE TABLE public.user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  achievement_id UUID REFERENCES public.achievements(id) ON DELETE CASCADE NOT NULL,
  progress INTEGER DEFAULT 0,
  unlocked_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE (user_id, achievement_id)
);

-- Transactions (coin history)
CREATE TABLE public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type transaction_type NOT NULL,
  amount INTEGER NOT NULL, -- positive for earn, negative for spend
  balance_after INTEGER NOT NULL,
  reference_type TEXT, -- session, redemption, achievement, manual
  reference_id UUID,
  description TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Bills table
CREATE TABLE public.bills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  session_id UUID REFERENCES public.sessions(id) ON DELETE SET NULL,
  amount DECIMAL(10,2) NOT NULL,
  status payment_status DEFAULT 'pending',
  payment_method TEXT, -- cash, upi, card
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Daily missions table
CREATE TABLE public.daily_missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  requirement_type TEXT NOT NULL,
  requirement_value INTEGER NOT NULL,
  coin_reward INTEGER NOT NULL,
  xp_reward INTEGER DEFAULT 0,
  is_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- User mission progress
CREATE TABLE public.user_missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  mission_id UUID REFERENCES public.daily_missions(id) ON DELETE CASCADE NOT NULL,
  progress INTEGER DEFAULT 0,
  completed_at TIMESTAMP WITH TIME ZONE,
  mission_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE (user_id, mission_id, mission_date)
);

-- Station bookings
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  station_id UUID REFERENCES public.stations(id) ON DELETE CASCADE,
  station_type TEXT,
  player_count INTEGER DEFAULT 1,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  duration_minutes INTEGER DEFAULT 60,
  status TEXT DEFAULT 'pending', -- pending, confirmed, cancelled, completed
  guest_name TEXT,
  guest_phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Cafe settings
CREATE TABLE public.cafe_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cafe_name TEXT DEFAULT 'Gaming Zone',
  logo_url TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  address TEXT,
  opening_time TIME DEFAULT '10:00',
  closing_time TIME DEFAULT '23:00',
  coin_rate_per_minute DECIMAL(5,2) DEFAULT 1.0,
  signup_bonus INTEGER DEFAULT 50,
  overtime_rate_multiplier DECIMAL(3,2) DEFAULT 1.5,
  power_on_with_session BOOLEAN DEFAULT true,
  auto_power_off BOOLEAN DEFAULT true,
  grace_period_minutes INTEGER DEFAULT 5,
  allow_overtime BOOLEAN DEFAULT true,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Insert default cafe settings
INSERT INTO public.cafe_settings (cafe_name) VALUES ('Arcade OS Gaming Zone');

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cafe_settings ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Function to check if user is admin or staff
CREATE OR REPLACE FUNCTION public.is_staff_or_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('admin', 'staff')
  )
$$;

-- RLS Policies

-- Profiles: Users can view their own, admins/staff can view all
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Staff can view all profiles" ON public.profiles
  FOR SELECT USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- User roles: Only admins can manage
CREATE POLICY "Admins can manage roles" ON public.user_roles
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can view own roles" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id);

-- Stations: Public read, staff/admin write
CREATE POLICY "Anyone can view stations" ON public.stations
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Staff can manage stations" ON public.stations
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

-- Devices: Staff/admin only
CREATE POLICY "Staff can manage devices" ON public.devices
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

-- Sessions: Users see own, staff see all
CREATE POLICY "Users can view own sessions" ON public.sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Staff can view all sessions" ON public.sessions
  FOR SELECT USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can manage sessions" ON public.sessions
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

-- Rewards: Public read, staff write
CREATE POLICY "Anyone can view enabled rewards" ON public.rewards
  FOR SELECT USING (is_enabled = true);

CREATE POLICY "Staff can manage rewards" ON public.rewards
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

-- Redemptions: Users see own, staff see all
CREATE POLICY "Users can view own redemptions" ON public.redemptions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create redemptions" ON public.redemptions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Staff can view all redemptions" ON public.redemptions
  FOR SELECT USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can update redemptions" ON public.redemptions
  FOR UPDATE USING (public.is_staff_or_admin(auth.uid()));

-- Achievements: Public read
CREATE POLICY "Anyone can view achievements" ON public.achievements
  FOR SELECT USING (is_enabled = true);

CREATE POLICY "Staff can manage achievements" ON public.achievements
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

-- User achievements: Users see own
CREATE POLICY "Users can view own achievements" ON public.user_achievements
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can manage achievements" ON public.user_achievements
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

-- Transactions: Users see own, staff see all
CREATE POLICY "Users can view own transactions" ON public.transactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Staff can view all transactions" ON public.transactions
  FOR SELECT USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can create transactions" ON public.transactions
  FOR INSERT WITH CHECK (public.is_staff_or_admin(auth.uid()));

-- Bills: Users see own, staff see all
CREATE POLICY "Users can view own bills" ON public.bills
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Staff can manage bills" ON public.bills
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

-- Daily missions: Public read
CREATE POLICY "Anyone can view missions" ON public.daily_missions
  FOR SELECT USING (is_enabled = true);

CREATE POLICY "Staff can manage missions" ON public.daily_missions
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

-- User missions: Users see own
CREATE POLICY "Users can view own mission progress" ON public.user_missions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Staff can manage mission progress" ON public.user_missions
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

-- Bookings: Users manage own, staff manage all
CREATE POLICY "Users can view own bookings" ON public.bookings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create bookings" ON public.bookings
  FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Staff can manage bookings" ON public.bookings
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

-- Cafe settings: Staff only
CREATE POLICY "Anyone can view cafe settings" ON public.cafe_settings
  FOR SELECT USING (true);

CREATE POLICY "Admins can update cafe settings" ON public.cafe_settings
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

-- Trigger to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, username, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1))
  );
  
  -- Assign default customer role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'customer');
  
  -- Create initial signup bonus transaction
  INSERT INTO public.transactions (user_id, type, amount, balance_after, reference_type, description)
  VALUES (NEW.id, 'bonus', 50, 50, 'signup', 'Welcome bonus for joining Arcade OS!');
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_stations_updated_at
  BEFORE UPDATE ON public.stations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_devices_updated_at
  BEFORE UPDATE ON public.devices
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_sessions_updated_at
  BEFORE UPDATE ON public.sessions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_rewards_updated_at
  BEFORE UPDATE ON public.rewards
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_redemptions_updated_at
  BEFORE UPDATE ON public.redemptions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for key tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.stations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.sessions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.redemptions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.devices;

-- Insert sample data

-- Sample stations
INSERT INTO public.stations (name, station_number, station_type, status, is_available) VALUES
  ('Gaming PC 1', 1, 'PC', 'online', true),
  ('Gaming PC 2', 2, 'PC', 'online', true),
  ('Gaming PC 3', 3, 'PC', 'offline', true),
  ('Gaming PC 4', 4, 'PC', 'online', true),
  ('PlayStation 1', 5, 'PS5', 'online', true),
  ('PlayStation 2', 6, 'PS5', 'online', true),
  ('Xbox 1', 7, 'Xbox', 'offline', false),
  ('VR Station', 8, 'VR', 'online', true);

-- Sample rewards
INSERT INTO public.rewards (name, description, category, coin_cost, stock_count, is_popular) VALUES
  ('Coffee', 'Hot brewed coffee', 'drinks', 100, -1, true),
  ('Energy Drink', 'Red Bull or Monster', 'drinks', 150, 50, true),
  ('Sandwich', 'Grilled chicken sandwich', 'snacks', 200, 30, false),
  ('Pizza Slice', 'Cheesy pepperoni slice', 'snacks', 180, 20, true),
  ('30 Min Bonus', 'Extra 30 minutes playtime', 'playtime', 300, -1, true),
  ('1 Hour Bonus', 'Extra 1 hour playtime', 'playtime', 500, -1, false),
  ('Gaming Mousepad', 'RGB gaming mousepad', 'merch', 1000, 10, false),
  ('Arcade T-Shirt', 'Exclusive Arcade OS tee', 'merch', 2000, 5, false);

-- Sample achievements
INSERT INTO public.achievements (name, description, icon_name, category, xp_reward, coin_reward, requirement_type, requirement_value) VALUES
  ('First Timer', 'Complete your first gaming session', 'gamepad', 'easy', 10, 25, 'sessions', 1),
  ('Regular', 'Complete 10 gaming sessions', 'star', 'easy', 50, 100, 'sessions', 10),
  ('Dedicated Gamer', 'Play for 10 hours total', 'clock', 'easy', 100, 200, 'playtime', 600),
  ('Reward Hunter', 'Redeem 5 rewards', 'gift', 'weekly', 75, 150, 'redemptions', 5),
  ('Social Butterfly', 'Refer 3 friends', 'users', 'weekly', 150, 300, 'referrals', 3),
  ('Marathon Runner', 'Play for 50 hours total', 'trophy', 'legendary', 500, 1000, 'playtime', 3000),
  ('Centurion', 'Complete 100 gaming sessions', 'crown', 'legendary', 1000, 2000, 'sessions', 100);

-- Sample daily missions
INSERT INTO public.daily_missions (name, description, requirement_type, requirement_value, coin_reward, xp_reward) VALUES
  ('Daily Player', 'Play for 30 minutes today', 'playtime', 30, 50, 10),
  ('Hour Power', 'Play for 1 hour today', 'playtime', 60, 100, 25),
  ('First Reward', 'Redeem any reward today', 'redemptions', 1, 25, 5),
  ('Bring a Friend', 'Refer a new player', 'referrals', 1, 100, 50);