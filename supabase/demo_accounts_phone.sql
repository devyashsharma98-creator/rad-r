-- Create demo accounts WITHOUT using ON CONFLICT
-- First check if users exist, then insert only if they don't

-- Demo Customer Account
DO $$
DECLARE
    customer_exists BOOLEAN;
    owner_exists BOOLEAN;
    customer_id UUID := gen_random_uuid();
    owner_id UUID := gen_random_uuid();
BEGIN
    -- Check if customer exists
    SELECT EXISTS(
        SELECT 1 FROM auth.users 
        WHERE lower(email) = lower('demo+customer@radroom.app')
    ) INTO customer_exists;
    
    -- Check if owner exists
    SELECT EXISTS(
        SELECT 1 FROM auth.users 
        WHERE lower(email) = lower('demo+owner@radroom.app')
    ) INTO owner_exists;
    
    -- Insert customer if doesn't exist
    IF NOT customer_exists THEN
        INSERT INTO auth.users (
            instance_id, id, aud, role, email, phone, encrypted_password,
            email_confirmed_at, phone_confirmed_at,
            raw_app_meta_data, raw_user_meta_data, created_at, updated_at
        ) VALUES (
            '00000000-0000-0000-0000-000000000000',
            customer_id,
            'authenticated',
            'authenticated',
            'demo+customer@radroom.app',
            '+919876543210',
            crypt('demo123456', gen_salt('bf')),
            NOW(),
            NOW(),
            '{"provider":"email","providers":["email"]}',
            '{"role":"customer","display_name":"Demo Customer"}',
            NOW(),
            NOW()
        );
        
        RAISE NOTICE 'Created demo customer account';
    ELSE
        RAISE NOTICE 'Demo customer already exists';
        -- Get existing customer id
        SELECT id INTO customer_id FROM auth.users 
        WHERE lower(email) = lower('demo+customer@radroom.app');
    END IF;
    
    -- Insert owner if doesn't exist
    IF NOT owner_exists THEN
        INSERT INTO auth.users (
            instance_id, id, aud, role, email, phone, encrypted_password,
            email_confirmed_at, phone_confirmed_at,
            raw_app_meta_data, raw_user_meta_data, created_at, updated_at
        ) VALUES (
            '00000000-0000-0000-0000-000000000000',
            owner_id,
            'authenticated',
            'authenticated',
            'demo+owner@radroom.app',
            '+919876543211',
            crypt('demo123456', gen_salt('bf')),
            NOW(),
            NOW(),
            '{"provider":"email","providers":["email"]}',
            '{"role":"owner","display_name":"Demo Owner"}',
            NOW(),
            NOW()
        );
        
        RAISE NOTICE 'Created demo owner account';
    ELSE
        RAISE NOTICE 'Demo owner already exists';
        -- Get existing owner id
        SELECT id INTO owner_id FROM auth.users 
        WHERE lower(email) = lower('demo+owner@radroom.app');
    END IF;
    
END $$;

-- Verify accounts were created
SELECT 
    au.id,
    au.email, 
    au.phone, 
    au.raw_user_meta_data->>'role' as role,
    au.email_confirmed_at IS NOT NULL as email_confirmed,
    au.phone_confirmed_at IS NOT NULL as phone_confirmed
FROM auth.users au
WHERE lower(au.email) IN (
    lower('demo+customer@radroom.app'), 
    lower('demo+owner@radroom.app')
);
