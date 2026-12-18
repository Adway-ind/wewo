-- Run once in MySQL Workbench while connected as root (File > Open SQL Script, then the lightning bolt).
-- Creates the WEWO database and a dedicated login used only by the WEWO server (see server/.env).
-- Before running: replace CHANGE_ME with a long random password and put the same password in DB_PASSWORD in server/.env.
-- Never commit the real password to this file.
CREATE DATABASE IF NOT EXISTS wewo_foods CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'wewo'@'localhost' IDENTIFIED BY 'CHANGE_ME';
GRANT ALL PRIVILEGES ON wewo_foods.* TO 'wewo'@'localhost';
FLUSH PRIVILEGES;
