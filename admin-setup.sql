-- Create admin users table
CREATE TABLE admin_users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    enabled BOOLEAN DEFAULT TRUE
);

-- Insert the main admin user with plain text password
INSERT INTO admin_users (username, password, email, first_name, last_name) 
VALUES ('mohansai', 'mohansai@123', 'mohansai@example.com', 'Mohan', 'Sai');

-- Create indexes for better performance
CREATE INDEX idx_admin_users_username ON admin_users(username);
CREATE INDEX idx_admin_users_email ON admin_users(email);

-- Also add the admin to the main users table for consistency
INSERT INTO users (first_name, last_name, email, password, role, enabled) 
VALUES ('Mohan', 'Sai', 'mohansai@example.com', 'mohansai@123', 'ADMIN', TRUE);
