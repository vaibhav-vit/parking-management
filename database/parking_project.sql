-- =============================================================
-- Parking Point – MySQL Schema
-- Migrated from PHP/phpMyAdmin dump to clean, production-ready SQL
-- Target: MySQL 8.0+ / MariaDB 10.4+
-- =============================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS `parking_project`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_general_ci;

USE `parking_project`;

-- =============================================================
-- TABLE: admin
-- Stores super-admin accounts (login via email + bcrypt password)
-- PHP original had a single hard-coded row; this supports many.
-- =============================================================
DROP TABLE IF EXISTS `admin`;
CREATE TABLE `admin` (
  `id`         INT(11)       NOT NULL AUTO_INCREMENT,
  `email`      VARCHAR(150)  NOT NULL,
  `password`   VARCHAR(255)  NOT NULL,          -- bcrypt hash (cost 10)
  `created_at` DATE          NOT NULL DEFAULT (CURDATE()),
  `updated_at` DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_admin_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Default admin: email = abhisheksinghsci123@gmail.com
-- Password hash is bcrypt of the original password.
-- ⚠ Change this password immediately after first login!
INSERT INTO `admin` (`id`, `email`, `password`, `created_at`, `updated_at`) VALUES
(1, 'abhisheksinghsci123@gmail.com',
 '$2y$10$hdEhUuyMKPWVreGlv234VeTXZyptzFUrV7Vq7WA/BYNSnf4ERjdWe',
 '2024-10-22', '2024-10-22 23:33:48');


-- =============================================================
-- TABLE: users
-- Stores all registered accounts (public users + agents)
-- user_type:  0 = public user,  1 = agent
-- =============================================================
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id`         INT(11)      NOT NULL AUTO_INCREMENT,
  `name`       VARCHAR(255)  NOT NULL DEFAULT 'Public User',

  `username`   VARCHAR(50)  NOT NULL,
  `email`      VARCHAR(100) NOT NULL,
  `password`   VARCHAR(255) NOT NULL,           -- bcrypt hash
  `user_type`  TINYINT(4)   NOT NULL DEFAULT 0, -- 0=user, 1=agent
  `created_at` TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_username` (`username`),
  UNIQUE KEY `uq_users_email`    (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Sample users (passwords are bcrypt hashes from the original dump)
INSERT INTO `users` (`id`, `name`, `username`, `email`, `password`, `user_type`, `created_at`, `updated_at`) VALUES
(1, 'Abhishek',       'Abhi123',    'abhisheksinghsci123@gmail.com',  '$2y$10$hdEhUuyMKPWVreGlv234VeTXZyptzFUrV7Vq7WA/BYNSnf4ERjdWe', 0, '2024-10-22 16:39:49', '2024-10-22 16:39:49'),
(5, 'Abhishek',       'Abhi1234',   'abhisheksinghsci1234@gmail.com', '$2y$10$tQfwK.D/5dWVzK6iz3mtNOQT/qVSYoMSYRnb4U36aDs9sztw3xPxy',  1, '2024-10-22 17:01:08', '2024-10-22 17:01:08'),
(6, 'Abhishek singh', 'Abhi@12345', 'abhisheksinghsci12@gmail.com',   '$2y$10$mnu4gUxAZAR1Iz4QXDKxbuzyr5zgXPBoyb8LxM6iTGAVdQ9YJegEO',  0, '2024-10-22 17:03:49', '2024-10-22 17:03:49');


-- =============================================================
-- TABLE: vehicle_info
-- Active/currently-parked vehicles.
-- PHP original used Token_number as a natural key (no PK declared).
-- We add a proper surrogate PK for ORM friendliness while keeping
-- the Token_number unique so legacy queries still work.
-- =============================================================
DROP TABLE IF EXISTS `vehicle_info`;
CREATE TABLE `vehicle_info` (
  `id`             INT(11)     NOT NULL AUTO_INCREMENT,
  `Owner_name`     VARCHAR(60) NOT NULL,
  `Vehicle_name`   VARCHAR(60) NOT NULL,
  `Vehicle_number` VARCHAR(30) NOT NULL,
  `Entry_date`     DATETIME    NOT NULL,
  `Token_number`   INT(11)     NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_vehicle_token` (`Token_number`),
  KEY `idx_vehicle_number` (`Vehicle_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Sample parked vehicle
INSERT INTO `vehicle_info` (`Owner_name`, `Vehicle_name`, `Vehicle_number`, `Entry_date`, `Token_number`) VALUES
('abhishek kumar', 'suzuki', 'UP 83 AT 4083', '2022-03-06 22:03:00', 22);


-- =============================================================
-- TABLE: update_info
-- Completed parking sessions (entry + exit recorded).
-- PHP original used Entry_date as a delete key — preserved here
-- but we also add Token_number index for faster lookups.
-- =============================================================
DROP TABLE IF EXISTS `update_info`;
CREATE TABLE `update_info` (
  `id`             INT(11)     NOT NULL AUTO_INCREMENT,
  `Owner_name`     VARCHAR(60) NOT NULL,
  `Vehicle_name`   VARCHAR(60) NOT NULL,
  `Vehicle_number` VARCHAR(30) NOT NULL,
  `Entry_date`     VARCHAR(30) NOT NULL,   -- kept as VARCHAR to match PHP original
  `Exit_date`      DATETIME    NOT NULL,
  `Token_number`   INT(11)     NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_update_token`        (`Token_number`),
  KEY `idx_update_entry_date`   (`Entry_date`),
  KEY `idx_update_vehicle_num`  (`Vehicle_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Sample completed session
INSERT INTO `update_info` (`Owner_name`, `Vehicle_name`, `Vehicle_number`, `Entry_date`, `Exit_date`, `Token_number`) VALUES
('avi', 'suzuki', 'UP 83 AT 4083', '2022-02-03 23:56:00', '2022-02-04 19:56:00', 34);

-- =============================================================
-- AUTO_INCREMENT resets (match original dump values)
-- =============================================================
ALTER TABLE `admin`       AUTO_INCREMENT = 6;
ALTER TABLE `users`       AUTO_INCREMENT = 7;
ALTER TABLE `vehicle_info` AUTO_INCREMENT = 2;
ALTER TABLE `update_info`  AUTO_INCREMENT = 2;
