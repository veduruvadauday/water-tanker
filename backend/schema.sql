CREATE DATABASE IF NOT EXISTS clearflow;
USE clearflow;

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS settings (
  id TINYINT PRIMARY KEY,
  max_orders_per_day INT NOT NULL DEFAULT 8,
  working_days JSON NOT NULL,
  notification_email VARCHAR(190) NOT NULL DEFAULT '',
  sender_email VARCHAR(190) NOT NULL DEFAULT '',
  email_notifications BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(120) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  overhead_tanks INT NOT NULL DEFAULT 0,
  underground_tanks INT NOT NULL DEFAULT 0,
  tank_type ENUM('underground','overhead','both') NOT NULL,
  address TEXT NOT NULL,
  latitude DECIMAL(10,7) NULL,
  longitude DECIMAL(10,7) NULL,
  status ENUM('pending','confirmed','completed','cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_appointment_date (appointment_date)
);
