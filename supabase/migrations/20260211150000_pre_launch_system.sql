-- =============================================================================
-- PRE-LAUNCH SYSTEM MIGRATION
-- RAD ROOM Gaming Cafe - Optimized for High Performance
-- Date: 2026-02-11
-- Features: Pre-registration, Waitlist, Challenges, Notifications, Activity Feed
-- =============================================================================

-- Enable UUID extension (Supabase uses gen_random_uuid)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- 1. CORE PRE-REGISTRATION TABLE (Optimized with indexes)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.pre_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE,
    referral_code VARCHAR(20) UNIQUE NOT NULL,
    referred_by VARCHAR(20) REFERENCES public.pre_registrations(referral_code),
    position INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'registered' CHECK (status IN ('registered', 'early_access', 'notified', 'converted')),
    bonus_coins INTEGER DEFAULT 100,
    total_coins_earned INTEGER DEFAULT 100,
    social_shares INTEGER DEFAULT 0,
    referral_count INTEGER DEFAULT 0,
    challenge_count INTEGER DEFAULT 0,
    notify_methods JSONB DEFAULT '["email"]'::jsonb,
    email_verified BOOLEAN DEFAULT false,
    phone_verified BOOLEAN DEFAULT false,
    city VARCHAR(50),
    country VARCHAR(50) DEFAULT 'India',
    source VARCHAR(50) DEFAULT 'website', -- 'website', 'referral', 'social', 'event'
    utm_campaign VARCHAR(100),
    ip_address INET,
    user_agent TEXT,
    last_active_at TIMESTAMP WITH TIME ZONE,
    email_sent_at TIMESTAMP WITH TIME ZONE,
    sms_sent_at TIMESTAMP WITH TIME ZONE,
    converted_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- PERFORMANCE INDEXES for pre_registrations
CREATE INDEX idx_pre_registrations_email ON public.pre_registrations(email);
CREATE INDEX idx_pre_registrations_referral_code ON public.pre_registrations(referral_code);
CREATE INDEX idx_pre_registrations_referred_by ON public.pre_registrations(referred_by) WHERE referred_by IS NOT NULL;
CREATE INDEX idx_pre_registrations_position ON public.pre_registrations(position);
CREATE INDEX idx_pre_registrations_status ON public.pre_registrations(status);
CREATE INDEX idx_pre_registrations_created_at ON public.pre_registrations(created_at DESC);
CREATE INDEX idx_pre_registrations_city ON public.pre_registrations(city) WHERE city IS NOT NULL;

-- Composite index for leaderboard queries
CREATE INDEX idx_pre_registrations_leaderboard ON public.pre_registrations(referral_count DESC, total_coins_earned DESC) 
WHERE status = 'registered';

-- =============================================================================
-- 2. PRE-LAUNCH CHALLENGES TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.pre_launch_challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(100) NOT NULL,
    description TEXT,
    type VARCHAR(50) NOT NULL CHECK (type IN ('referral', 'social', 'profile', 'daily', 'quiz', 'engagement')),
    reward_coins INTEGER DEFAULT 0,
    reward_xp INTEGER DEFAULT 0,
    requirement_count INTEGER DEFAULT 1,
    requirement_type VARCHAR(50), -- 'invite', 'share', 'complete_profile', 'daily_login', etc.
    difficulty VARCHAR(20) DEFAULT 'easy' CHECK (difficulty IN ('easy', 'medium', 'hard', 'legendary')),
    icon_name VARCHAR(50) DEFAULT 'trophy',
    badge_url VARCHAR(255),
    is_repeatable BOOLEAN DEFAULT false,
    max_repeats INTEGER DEFAULT 1,
    cooldown_hours INTEGER DEFAULT 0,
    start_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    end_date TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- PERFORMANCE INDEXES
CREATE INDEX idx_challenges_type ON public.pre_launch_challenges(type);
CREATE INDEX idx_challenges_active ON public.pre_launch_challenges(is_active, start_date, end_date);
CREATE INDEX idx_challenges_sort ON public.pre_launch_challenges(sort_order);

-- =============================================================================
-- 3. USER CHALLENGES PROGRESS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.user_challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.pre_registrations(id) ON DELETE CASCADE,
    challenge_id UUID NOT NULL REFERENCES public.pre_launch_challenges(id) ON DELETE CASCADE,
    progress INTEGER DEFAULT 0,
    target INTEGER NOT NULL,
    completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMP WITH TIME ZONE,
    claim_attempts INTEGER DEFAULT 0,
    last_claim_at TIMESTAMP WITH TIME ZONE,
    reward_claimed BOOLEAN DEFAULT false,
    reward_claimed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, challenge_id)
);

-- PERFORMANCE INDEXES
CREATE INDEX idx_user_challenges_user ON public.user_challenges(user_id);
CREATE INDEX idx_user_challenges_challenge ON public.user_challenges(challenge_id);
CREATE INDEX idx_user_challenges_completed ON public.user_challenges(user_id, completed) WHERE completed = false;
CREATE INDEX idx_user_challenges_claimed ON public.user_challenges(user_id, reward_claimed) WHERE reward_claimed = false;

-- =============================================================================
-- 4. ACTIVITY FEED TABLE (Time-series optimized)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.activity_feed (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.pre_registrations(id) ON DELETE SET NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('registration', 'referral', 'challenge_completed', 'social_share', 'milestone', 'system')),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    city VARCHAR(50),
    country VARCHAR(50),
    is_public BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- PERFORMANCE INDEXES (optimized for time-series queries)
CREATE INDEX idx_activity_feed_created_at ON public.activity_feed(created_at DESC);
CREATE INDEX idx_activity_feed_type ON public.activity_feed(type);
CREATE INDEX idx_activity_feed_public ON public.activity_feed(created_at DESC) WHERE is_public = true;
CREATE INDEX idx_activity_feed_user ON public.activity_feed(user_id) WHERE user_id IS NOT NULL;

-- Partitioning ready for high volume (if needed later)
-- CREATE INDEX idx_activity_feed_created_at_brin ON public.activity_feed USING BRIN (created_at);

-- =============================================================================
-- 5. NOTIFICATIONS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.pre_registrations(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL CHECK (type IN ('email', 'sms', 'push', 'in_app')),
    channel VARCHAR(50) NOT NULL, -- 'welcome', 'referral', 'challenge', 'launch', 'reminder'
    subject VARCHAR(255),
    content TEXT,
    template_id VARCHAR(100),
    template_data JSONB DEFAULT '{}'::jsonb,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'delivered', 'failed', 'opened', 'clicked')),
    sent_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    opened_at TIMESTAMP WITH TIME ZONE,
    clicked_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    scheduled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- PERFORMANCE INDEXES
CREATE INDEX idx_notifications_user ON public.notifications(user_id, created_at DESC);
CREATE INDEX idx_notifications_status ON public.notifications(status) WHERE status IN ('pending', 'failed');
CREATE INDEX idx_notifications_scheduled ON public.notifications(scheduled_at) WHERE status = 'pending' AND scheduled_at IS NOT NULL;
CREATE INDEX idx_notifications_channel ON public.notifications(channel, status);

-- =============================================================================
-- 6. SOCIAL SHARES TRACKING TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.social_shares (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.pre_registrations(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL CHECK (platform IN ('whatsapp', 'instagram', 'facebook', 'twitter', 'telegram', 'copy_link', 'other')),
    shared_url TEXT NOT NULL,
    referrer_code VARCHAR(20),
    ip_address INET,
    user_agent TEXT,
    clicked BOOLEAN DEFAULT false,
    clicked_at TIMESTAMP WITH TIME ZONE,
    conversions INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- PERFORMANCE INDEXES
CREATE INDEX idx_social_shares_user ON public.social_shares(user_id);
CREATE INDEX idx_social_shares_platform ON public.social_shares(platform);
CREATE INDEX idx_social_shares_referrer ON public.social_shares(referrer_code) WHERE referrer_code IS NOT NULL;
CREATE INDEX idx_social_shares_created ON public.social_shares(created_at DESC);

-- =============================================================================
-- 7. LAUNCH CONFIG TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.launch_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(100) UNIQUE NOT NULL,
    value TEXT NOT NULL,
    data_type VARCHAR(20) DEFAULT 'string' CHECK (data_type IN ('string', 'integer', 'boolean', 'json', 'timestamp')),
    description TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_by UUID REFERENCES public.profiles(user_id)
);

-- Insert default launch configuration
INSERT INTO public.launch_config (key, value, data_type, description) VALUES
('launch_date', '2026-03-01T00:00:00+05:30', 'timestamp', 'Official cafe launch date'),
('pre_launch_mode', 'true', 'boolean', 'Enable pre-launch features'),
('registration_bonus_coins', '100', 'integer', 'Coins awarded for pre-registration'),
('referral_bonus_coins', '100', 'integer', 'Coins awarded for each referral'),
('max_waitlist_vip', '100', 'integer', 'Number of VIP spots for top referrers'),
('enable_notifications', 'true', 'boolean', 'Enable email/SMS notifications'),
('show_countdown', 'true', 'boolean', 'Show countdown timer on landing page'),
('coming_soon_title', 'RAD ROOM - Coming Soon!', 'string', 'Title for coming soon page'),
('coming_soon_description', 'The ultimate gaming experience is launching soon. Pre-register now!', 'string', 'Description for coming soon page');

-- =============================================================================
-- 8. FUNCTIONS & TRIGGERS (Optimized for performance)
-- =============================================================================

-- Function: Generate unique referral code
CREATE OR REPLACE FUNCTION generate_referral_code()
RETURNS TRIGGER AS $$
DECLARE
    code VARCHAR(20);
    exists_check BOOLEAN;
BEGIN
    LOOP
        -- Generate code: RAD + 6 alphanumeric characters
        code := 'RAD' || UPPER(SUBSTRING(MD5(RANDOM()::TEXT), 1, 6));
        
        -- Check if code exists
        SELECT EXISTS(SELECT 1 FROM public.pre_registrations WHERE referral_code = code)
        INTO exists_check;
        
        EXIT WHEN NOT exists_check;
    END LOOP;
    
    NEW.referral_code := code;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_generate_referral_code
    BEFORE INSERT ON public.pre_registrations
    FOR EACH ROW
    EXECUTE FUNCTION generate_referral_code();

-- Function: Auto-assign position number
CREATE OR REPLACE FUNCTION assign_waitlist_position()
RETURNS TRIGGER AS $$
DECLARE
    next_position INTEGER;
BEGIN
    -- Get next position (uses sequence-like approach for performance)
    SELECT COALESCE(MAX(position), 0) + 1
    INTO next_position
    FROM public.pre_registrations;
    
    NEW.position := next_position;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_assign_position
    BEFORE INSERT ON public.pre_registrations
    FOR EACH ROW
    EXECUTE FUNCTION assign_waitlist_position();

-- Function: Track referral and update counts
CREATE OR REPLACE FUNCTION handle_referral()
RETURNS TRIGGER AS $$
BEGIN
    -- If user was referred, update referrer's count
    IF NEW.referred_by IS NOT NULL THEN
        -- Update referrer's count
        UPDATE public.pre_registrations
        SET 
            referral_count = referral_count + 1,
            bonus_coins = bonus_coins + 100,
            total_coins_earned = total_coins_earned + 100,
            updated_at = NOW()
        WHERE referral_code = NEW.referred_by;
        
        -- Create activity feed entry
        INSERT INTO public.activity_feed (type, title, description, metadata)
        VALUES (
            'referral',
            'New Referral!',
            'Someone joined using a referral code',
            jsonb_build_object('referrer_code', NEW.referred_by)
        );
    END IF;
    
    -- Create registration activity
    INSERT INTO public.activity_feed (user_id, type, title, description, city, country)
    VALUES (
        NEW.id,
        'registration',
        'New Gamer Joined!',
        NEW.name || ' just pre-registered',
        NEW.city,
        NEW.country
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_handle_referral
    AFTER INSERT ON public.pre_registrations
    FOR EACH ROW
    EXECUTE FUNCTION handle_referral();

-- Function: Update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_pre_registrations_updated_at
    BEFORE UPDATE ON public.pre_registrations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_challenges_updated_at
    BEFORE UPDATE ON public.user_challenges
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function: Get user's waitlist position with tier
CREATE OR REPLACE FUNCTION get_waitlist_status(p_user_id UUID)
RETURNS TABLE (
    current_position INTEGER,
    total_registrations BIGINT,
    tier VARCHAR(20),
    tier_benefits TEXT,
    referrals_needed INTEGER
) AS $$
DECLARE
    v_position INTEGER;
    v_total BIGINT;
    v_tier VARCHAR(20);
    v_benefits TEXT;
    v_needed INTEGER;
BEGIN
    -- Get user's position
    SELECT position INTO v_position
    FROM public.pre_registrations
    WHERE id = p_user_id;
    
    -- Get total count
    SELECT COUNT(*) INTO v_total
    FROM public.pre_registrations
    WHERE status = 'registered';
    
    -- Determine tier
    IF v_position <= 10 THEN
        v_tier := 'VIP';
        v_benefits := 'Free lifetime premium access + 500 bonus coins';
        v_needed := 0;
    ELSIF v_position <= 50 THEN
        v_tier := 'Gold';
        v_benefits := 'Early access + 300 bonus coins';
        v_needed := GREATEST(0, 10 - (SELECT referral_count FROM public.pre_registrations WHERE id = p_user_id));
    ELSIF v_position <= 100 THEN
        v_tier := 'Silver';
        v_benefits := 'Priority access + 200 bonus coins';
        v_needed := GREATEST(0, 50 - (SELECT referral_count FROM public.pre_registrations WHERE id = p_user_id));
    ELSE
        v_tier := 'Standard';
        v_benefits := '100 bonus coins on launch';
        v_needed := GREATEST(0, 100 - (SELECT referral_count FROM public.pre_registrations WHERE id = p_user_id));
    END IF;
    
    RETURN QUERY SELECT v_position, v_total, v_tier, v_benefits, v_needed;
END;
$$ LANGUAGE plpgsql;

-- Function: Complete challenge and award coins
CREATE OR REPLACE FUNCTION complete_challenge(
    p_user_id UUID,
    p_challenge_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
    v_reward_coins INTEGER;
    v_user_challenge_id UUID;
BEGIN
    -- Get challenge reward
    SELECT reward_coins INTO v_reward_coins
    FROM public.pre_launch_challenges
    WHERE id = p_challenge_id;
    
    -- Update user challenge
    UPDATE public.user_challenges
    SET 
        completed = true,
        completed_at = NOW(),
        progress = target
    WHERE user_id = p_user_id 
    AND challenge_id = p_challenge_id
    AND completed = false
    RETURNING id INTO v_user_challenge_id;
    
    IF v_user_challenge_id IS NULL THEN
        RETURN false;
    END IF;
    
    -- Award coins
    UPDATE public.pre_registrations
    SET 
        total_coins_earned = total_coins_earned + v_reward_coins,
        challenge_count = challenge_count + 1,
        updated_at = NOW()
    WHERE id = p_user_id;
    
    -- Create activity
    INSERT INTO public.activity_feed (user_id, type, title, metadata)
    VALUES (
        p_user_id,
        'challenge_completed',
        'Challenge Completed!',
        jsonb_build_object('challenge_id', p_challenge_id, 'reward', v_reward_coins)
    );
    
    RETURN true;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- 9. SAMPLE CHALLENGES DATA
-- =============================================================================

INSERT INTO public.pre_launch_challenges (title, description, type, reward_coins, reward_xp, requirement_count, requirement_type, difficulty, icon_name, sort_order) VALUES
('🎯 Referral Champion', 'Invite 5 friends to pre-register', 'referral', 200, 50, 5, 'invite', 'medium', 'users', 1),
('📱 Social Media Star', 'Share on Instagram or Facebook', 'social', 100, 25, 1, 'share', 'easy', 'share-2', 2),
('👤 Profile Complete', 'Add your profile picture and bio', 'profile', 50, 10, 1, 'complete_profile', 'easy', 'user', 3),
('🎮 Daily Check-in', 'Visit the app 7 days in a row', 'daily', 150, 30, 7, 'daily_login', 'medium', 'calendar', 4),
('🔥 Early Bird', 'Be among the first 100 to register', 'engagement', 300, 100, 1, 'early_registration', 'hard', 'zap', 5),
('💎 Super Referrer', 'Invite 20 friends (max 3 attempts)', 'referral', 500, 150, 20, 'invite', 'legendary', 'crown', 6),
('📧 Email Verified', 'Verify your email address', 'profile', 25, 5, 1, 'verify_email', 'easy', 'mail', 7),
('📱 WhatsApp Share', 'Share via WhatsApp status', 'social', 75, 15, 1, 'whatsapp_share', 'easy', 'message-circle', 8);

-- =============================================================================
-- 10. ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================

ALTER TABLE public.pre_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_shares ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own pre-registration
CREATE POLICY "Users can view own pre-registration"
ON public.pre_registrations FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- Policy: Public can create pre-registration (for signup)
CREATE POLICY "Public can create pre-registration"
ON public.pre_registrations FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Policy: Users can update their own record
CREATE POLICY "Users can update own pre-registration"
ON public.pre_registrations FOR UPDATE
TO authenticated
USING (auth.uid() = id);

-- Policy: Users can view their own challenges
CREATE POLICY "Users can view own challenges"
ON public.user_challenges FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Policy: System can insert user challenges
CREATE POLICY "System can insert user challenges"
ON public.user_challenges FOR INSERT
TO authenticated
WITH CHECK (true);

-- Policy: Users can update own challenges
CREATE POLICY "Users can update own challenges"
ON public.user_challenges FOR UPDATE
TO authenticated
USING (user_id = auth.uid());

-- =============================================================================
-- 11. ANALYTICS VIEWS (For Dashboard)
-- =============================================================================

CREATE OR REPLACE VIEW public.pre_launch_stats AS
SELECT
    (SELECT COUNT(*) FROM public.pre_registrations WHERE status = 'registered') as total_registrations,
    (SELECT COUNT(*) FROM public.pre_registrations WHERE referred_by IS NOT NULL) as referral_signups,
    (SELECT COUNT(*) FROM public.activity_feed WHERE type = 'registration' AND created_at > NOW() - INTERVAL '24 hours') as registrations_today,
    (SELECT COALESCE(SUM(total_coins_earned), 0) FROM public.pre_registrations) as total_coins_distributed,
    (SELECT COUNT(*) FROM public.user_challenges WHERE completed = true) as challenges_completed,
    (SELECT COUNT(*) FROM public.social_shares) as total_social_shares;

-- =============================================================================
-- 12. REALTIME SUBSCRIPTIONS
-- =============================================================================

ALTER PUBLICATION supabase_realtime ADD TABLE public.pre_registrations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.activity_feed;
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_challenges;

-- =============================================================================
-- 13. PERFORMANCE OPTIMIZATION NOTES
-- =============================================================================

-- For high-traffic scenarios (10,000+ users), consider:
-- 1. Partitioning activity_feed by created_at (monthly)
-- 2. Archiving old notifications (> 90 days)
-- 3. Caching leaderboard in Redis
-- 4. Using materialized views for complex analytics
-- 5. Connection pooling for database

-- =============================================================================
-- END OF MIGRATION
-- =============================================================================
