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
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Staff can view all profiles" ON public.profiles
  FOR SELECT USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage roles" ON public.user_roles
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can view own roles" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view stations" ON public.stations
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Staff can manage stations" ON public.stations
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can manage devices" ON public.devices
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Users can view own sessions" ON public.sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Staff can view all sessions" ON public.sessions
  FOR SELECT USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can manage sessions" ON public.sessions
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Anyone can view enabled rewards" ON public.rewards
  FOR SELECT USING (is_enabled = true);

CREATE POLICY "Staff can manage rewards" ON public.rewards
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Users can view own redemptions" ON public.redemptions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create redemptions" ON public.redemptions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Staff can view all redemptions" ON public.redemptions
  FOR SELECT USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can update redemptions" ON public.redemptions
  FOR UPDATE USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Anyone can view achievements" ON public.achievements
  FOR SELECT USING (is_enabled = true);

CREATE POLICY "Staff can manage achievements" ON public.achievements
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Users can view own achievements" ON public.user_achievements
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can manage achievements" ON public.user_achievements
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Users can view own transactions" ON public.transactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Staff can view all transactions" ON public.transactions
  FOR SELECT USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can create transactions" ON public.transactions
  FOR INSERT WITH CHECK (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Users can view own bills" ON public.bills
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Staff can manage bills" ON public.bills
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Anyone can view missions" ON public.daily_missions
  FOR SELECT USING (is_enabled = true);

CREATE POLICY "Staff can manage missions" ON public.daily_missions
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Users can view own mission progress" ON public.user_missions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Staff can manage mission progress" ON public.user_missions
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Users can view own bookings" ON public.bookings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create bookings" ON public.bookings
  FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Staff can manage bookings" ON public.bookings
  FOR ALL USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Anyone can view cafe settings" ON public.cafe_settings
  FOR SELECT USING (true);

CREATE POLICY "Admins can update cafe settings" ON public.cafe_settings
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));;
