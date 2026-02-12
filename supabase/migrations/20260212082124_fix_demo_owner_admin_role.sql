-- Add admin role to existing demo owner account
-- This fixes the "Access denied" issue for demo+owner@radroom.app

-- First check if the user exists
DO $$
DECLARE
    owner_id UUID;
BEGIN
    -- Get the demo owner user ID
    SELECT id INTO owner_id
    FROM auth.users
    WHERE email = 'demo+owner@radroom.app';
    
    IF owner_id IS NOT NULL THEN
        -- Insert admin role if not exists
        INSERT INTO user_roles (user_id, role)
        VALUES (owner_id, 'admin')
        ON CONFLICT (user_id, role) DO NOTHING;
        
        RAISE NOTICE 'Added admin role to demo owner: %', owner_id;
    ELSE
        RAISE NOTICE 'Demo owner user not found';
    END IF;
END $$;

-- Also add for customer if needed (staff role for testing)
DO $$
DECLARE
    customer_id UUID;
BEGIN
    SELECT id INTO customer_id
    FROM auth.users
    WHERE email = 'demo+customer@radroom.app';
    
    IF customer_id IS NOT NULL THEN
        -- Ensure customer has no admin access (customer role only)
        DELETE FROM user_roles 
        WHERE user_id = customer_id 
        AND role IN ('admin', 'staff', 'owner');
        
        RAISE NOTICE 'Ensured demo customer has no admin access: %', customer_id;
    END IF;
END $$;

-- Verify results
SELECT 
    u.email,
    ur.role,
    u.created_at
FROM auth.users u
LEFT JOIN user_roles ur ON ur.user_id = u.id
WHERE u.email LIKE 'demo+%@radroom.app'
ORDER BY u.email;