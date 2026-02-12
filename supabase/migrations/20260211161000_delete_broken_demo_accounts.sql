-- Fix demo accounts - delete and recreate via API pattern
-- Since SQL-created accounts lack proper auth schema, we'll delete them
-- and let the Login.tsx auto-create feature handle it via API

-- First, delete broken demo accounts
DELETE FROM auth.users 
WHERE email IN ('demo+customer@radroom.app', 'demo+owner@radroom.app');

-- Also clean up any orphaned profiles
DELETE FROM public.profiles 
WHERE id NOT IN (SELECT id FROM auth.users);

-- Verify deletion
SELECT 'Demo accounts deleted' as status, 
       COUNT(*) as remaining_demo_users
FROM auth.users 
WHERE email IN ('demo+customer@radroom.app', 'demo+owner@radroom.app');
