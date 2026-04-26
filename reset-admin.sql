-- Delete existing admin users
DELETE FROM users WHERE email = 'mohansai@example.com';
DELETE FROM admin_users WHERE email = 'mohansai@example.com';

-- Insert the main admin user with plain text password
INSERT INTO admin_users (username, password, email, first_name, last_name) 
VALUES ('mohansai', 'mohansai@123', 'mohansai@example.com', 'Mohan', 'Sai');

-- Also add the admin to the main users table for consistency
INSERT INTO users (first_name, last_name, email, password, role, enabled) 
VALUES ('Mohan', 'Sai', 'mohansai@example.com', 'mohansai@123', 'ADMIN', TRUE);
