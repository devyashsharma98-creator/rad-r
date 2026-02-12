-- Check current roles for demo accounts
SELECT 
    u.id,
    u.email,
    ur.role,
    u.created_at
FROM auth.users u
LEFT JOIN user_roles ur ON ur.user_id = u.id
WHERE u.email LIKE 'demo+%@radroom.app'
ORDER BY u.email;
