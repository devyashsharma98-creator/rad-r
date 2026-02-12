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
  coin_balance INTEGER DEFAULT 50,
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
  station_type TEXT DEFAULT 'PC',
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
  category TEXT DEFAULT 'snacks',
  coin_cost INTEGER NOT NULL,
  stock_count INTEGER DEFAULT -1,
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
  category TEXT DEFAULT 'easy',
  xp_reward INTEGER DEFAULT 10,
  coin_reward INTEGER DEFAULT 0,
  requirement_type TEXT NOT NULL,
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
  amount INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  reference_type TEXT,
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
  payment_method TEXT,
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
  status TEXT DEFAULT 'pending',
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
INSERT INTO public.cafe_settings (cafe_name) VALUES ('Arcade OS Gaming Zone');;
