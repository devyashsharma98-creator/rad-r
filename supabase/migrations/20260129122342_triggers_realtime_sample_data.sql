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
  ('Bring a Friend', 'Refer a new player', 'referrals', 1, 100, 50);;
