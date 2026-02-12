-- Add admin role to existing demo owner account
-- This fixes the "Access denied" issue for demo+owner@radroom.app

-- Get the user ID first and add admin role
INSERT INTO user_roles (user_id, role)
SELECT id, 'admin'
FROM auth.users
WHERE email = 'demo+owner@radroom.app'
ON CONFLICT (user_id, role) DO NOTHING;

-- Verify the role was added
SELECT u.email, ur.role
FROM auth.users u
JOIN user_roles ur ON ur.user_id = u.id
WHERE u.email = 'demo+owner@radroom.app';
