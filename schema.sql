-- Database for the event app. Run once:  mysql -u <user> -p < schema.sql
-- (Database name must match DB_NAME, default "final".)
CREATE DATABASE IF NOT EXISTS `final`;
USE `final`;

CREATE TABLE IF NOT EXISTS `users` (
  `id`         INT AUTO_INCREMENT PRIMARY KEY,
  `username`   VARCHAR(50)  NOT NULL UNIQUE,
  `password`   VARCHAR(255) NOT NULL,
  `email`      VARCHAR(100),
  `avatar`     VARCHAR(255) DEFAULT 'default-avatar.png',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS `events` (
  `id`         INT AUTO_INCREMENT PRIMARY KEY,
  `topic`      VARCHAR(255) NOT NULL,
  `details`    TEXT,
  `university` VARCHAR(255),
  `faculty`    VARCHAR(255),
  `filePath`   VARCHAR(255),
  `postedBy`   VARCHAR(255),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS `event_members` (
  `id`        INT AUTO_INCREMENT PRIMARY KEY,
  `eventID`   INT NOT NULL,
  `username`  VARCHAR(50) NOT NULL,
  `joined_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `one_join_per_user` (`eventID`, `username`)
);
