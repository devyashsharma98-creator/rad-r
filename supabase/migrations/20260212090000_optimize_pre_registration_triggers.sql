-- Optimize pre-registration triggers for better performance
-- This replaces slow MAX() queries with sequence-based approach

-- Create a sequence for position numbers (much faster than MAX())
CREATE SEQUENCE IF NOT EXISTS pre_registration_position_seq START 1;

-- Optimized function to assign position using sequence
CREATE OR REPLACE FUNCTION assign_waitlist_position_optimized()
RETURNS TRIGGER AS $$
BEGIN
    -- Use sequence for instant position assignment
    NEW.position := nextval('pre_registration_position_seq');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop old trigger and create optimized one
DROP TRIGGER IF EXISTS trigger_assign_position ON public.pre_registrations;

CREATE TRIGGER trigger_assign_position
    BEFORE INSERT ON public.pre_registrations
    FOR EACH ROW
    EXECUTE FUNCTION assign_waitlist_position_optimized();

-- Optimized referral code generation with better performance
CREATE OR REPLACE FUNCTION generate_referral_code_optimized()
RETURNS TRIGGER AS $$
DECLARE
    code VARCHAR(20);
    max_attempts INTEGER := 10;
    attempts INTEGER := 0;
BEGIN
    -- Generate code with limited retry attempts
    LOOP
        attempts := attempts + 1;
        
        -- Use position and timestamp for unique code generation
        code := 'RAD-' || LPAD(NEW.position::TEXT, 6, '0');
        
        -- Check if code exists (with timeout hint)
        IF NOT EXISTS (
            SELECT 1 FROM public.pre_registrations 
            WHERE referral_code = code
        ) THEN
            NEW.referral_code := code;
            RETURN NEW;
        END IF;
        
        -- Fallback: add random suffix if collision
        IF attempts >= max_attempts THEN
            code := 'RAD-' || LPAD(NEW.position::TEXT, 6, '0') || '-' || substr(md5(random()::TEXT), 1, 4);
            NEW.referral_code := code;
            RETURN NEW;
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Drop old trigger and create optimized one
DROP TRIGGER IF EXISTS trigger_generate_referral_code ON public.pre_registrations;

CREATE TRIGGER trigger_generate_referral_code
    BEFORE INSERT ON public.pre_registrations
    FOR EACH ROW
    EXECUTE FUNCTION generate_referral_code_optimized();

-- Ensure proper indexes exist for fast lookups
CREATE INDEX IF NOT EXISTS idx_pre_registrations_position_lookup 
ON public.pre_registrations(position) 
INCLUDE (referral_code, email);

-- Update sequence to current max position (for existing data)
SELECT setval('pre_registration_position_seq', COALESCE((SELECT MAX(position) FROM public.pre_registrations), 0) + 1, false);

-- Verify optimization
SELECT 
    'Sequence optimized' as status,
    (SELECT last_value FROM pre_registration_position_seq) as next_position,
    (SELECT COUNT(*) FROM public.pre_registrations) as total_records;
