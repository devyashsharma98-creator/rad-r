-- Create demo accounts via Supabase CLI
-- This will be executed using: supabase db push or supabase migration

-- First check if users exist
DO $$
DECLARE
    customer_exists BOOLEAN;
    owner_exists BOOLEAN;
    customer_id UUID;
    owner_id UUID;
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
    
    RAISE NOTICE 'Customer exists: %, Owner exists: %', customer_exists, owner_exists;
    
    -- Insert customer if doesn't exist
    IF NOT customer_exists THEN
        customer_id := gen_random_uuid();
        
        INSERT INTO auth.users (
            instance_id, id, aud, role, email, encrypted_password,
            email_confirmed_at, email_change_confirm_status,
            raw_app_meta_data, raw_user_meta_data,
            created_at, updated_at
        ) VALUES (
            '00000000-0000-0000-0000-000000000000',
            customer_id,
            'authenticated',
            'authenticated',
            'demo+customer@radroom.app',
            crypt('demo123456', gen_salt('bf')),
            NOW(),
            0,
            '{"provider":"email","providers":["email"]}',
            '{"role":"customer","display_name":"Demo Customer"}',
            NOW(),
            NOW()
        );
        
        RAISE NOTICE 'Created demo customer: %', customer_id;
    ELSE
        SELECT id INTO customer_id FROM auth.users 
        WHERE lower(email) = lower('demo+customer@radroom.app');
        RAISE NOTICE 'Demo customer already exists: %', customer_id;
    END IF;
    
    -- Insert owner if doesn't exist
    IF NOT owner_exists THEN
        owner_id := gen_random_uuid();
        
        INSERT INTO auth.users (
            instance_id, id, aud, role, email, encrypted_password,
            email_confirmed_at, email_change_confirm_status,
            raw_app_meta_data, raw_user_meta_data,
            created_at, updated_at
        ) VALUES (
            '00000000-0000-0000-0000-000000000000',
            owner_id,
            'authenticated',
            'authenticated',
            'demo+owner@radroom.app',
            crypt('demo123456', gen_salt('bf')),
            NOW(),
            0,
            '{"provider":"email","providers":["email"]}',
            '{"role":"owner","display_name":"Demo Owner"}',
            NOW(),
            NOW()
        );
        
        RAISE NOTICE 'Created demo owner: %', owner_id;
    ELSE
        SELECT id INTO owner_id FROM auth.users 
        WHERE lower(email) = lower('demo+owner@radroom.app');
        RAISE NOTICE 'Demo owner already exists: %', owner_id;
    END IF;
END $$;

-- Show results
SELECT 
    id,
    email, 
    raw_user_meta_data->>'role' as role,
    email_confirmed_at IS NOT NULL as confirmed,
    created_at
FROM auth.users 
WHERE email LIKE 'demo+%@radroom.app';
