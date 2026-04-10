-- Database Schema for Internal Portal

CREATE DATABASE IF NOT EXISTS internal_portal;
USE internal_portal;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    department VARCHAR(50) NOT NULL,
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notices Table
CREATE TABLE IF NOT EXISTS notices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    type ENUM('maintenance', 'urgent', 'meeting', 'general') NOT NULL,
    submitted_by VARCHAR(50) NOT NULL,
    submitted_date DATETIME NOT NULL,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    approved_by VARCHAR(50),
    approval_date DATETIME,
    FOREIGN KEY (submitted_by) REFERENCES users(user_id)
);

-- Knowledge Posts Table
CREATE TABLE IF NOT EXISTS knowledge_posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(50) NOT NULL,
    submitted_by VARCHAR(50) NOT NULL,
    submitted_date DATETIME NOT NULL,
    visibility ENUM('public', 'it-only', 'private') DEFAULT 'public',
    allow_comments BOOLEAN DEFAULT TRUE,
    allow_likes BOOLEAN DEFAULT TRUE,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    approved_by VARCHAR(50),
    approval_date DATETIME,
    likes INT DEFAULT 0,
    FOREIGN KEY (submitted_by) REFERENCES users(user_id)
);

-- Achievements Table
CREATE TABLE IF NOT EXISTS achievements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    image VARCHAR(255),
    submitted_by VARCHAR(50) NOT NULL,
    submitted_date DATETIME NOT NULL,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    approved_by VARCHAR(50),
    approval_date DATETIME,
    FOREIGN KEY (submitted_by) REFERENCES users(user_id)
);

-- Approvals History Table
CREATE TABLE IF NOT EXISTS approvals_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item_type ENUM('notice', 'knowledge', 'achievement') NOT NULL,
    item_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    action ENUM('approved', 'rejected') NOT NULL,
    action_date DATETIME NOT NULL,
    action_by VARCHAR(100) NOT NULL,
    rejection_reason VARCHAR(255),
    rejection_comments TEXT
);

-- Insert Demo Users (Passwords are demopass123 hashed)
-- Note: In a real app, use password_hash() in PHP.
-- For demo purposes, I'll insert a few.
INSERT INTO users (user_id, name, password_hash, role, department, is_admin) VALUES
('admin001', 'Admin User', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Administrator', 'Management', 1),
('emp001', 'John Smith', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Employee', 'IT', 0);
