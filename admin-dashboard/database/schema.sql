CREATE DATABASE IF NOT EXISTS charts;

USE charts;

CREATE TABLE IF NOT EXISTS user (
                                    id INT PRIMARY KEY AUTO_INCREMENT,
                                    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    firstname VARCHAR(100),
    lastname VARCHAR(100),
    phoneNumber VARCHAR(20) NOT NULL UNIQUE,
    companyName VARCHAR(255),
    address TEXT,
    city VARCHAR(100),
    country VARCHAR(100),
    role VARCHAR(50),
    subsUpdateAt DATETIME,
    renewAt DATETIME,
    subsPlan ENUM('weekly', 'monthly','quarterly', 'annually'),
    subscribed BOOLEAN,
    subscriptionId VARCHAR(255),
    type ENUM('individual', 'corporate'),
    cancelled BOOLEAN DEFAULT FALSE,
    cancelAt DATETIME,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );

CREATE TABLE IF NOT EXISTS categories (
                                          id INT PRIMARY KEY AUTO_INCREMENT,
    slug VARCHAR(255),
    name VARCHAR(255),
    category_order INT,
    active BOOLEAN,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );

CREATE TABLE IF NOT EXISTS charts (
                                      id INT PRIMARY KEY AUTO_INCREMENT,
    catId INT,
    category VARCHAR(100),
    title VARCHAR(255) NOT NULL,
    smallDescription TEXT,
    description TEXT,
    isPremium BOOLEAN,
    imageURL TEXT,
    thumbURL TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (catId) REFERENCES categories(id)
    );

CREATE TABLE IF NOT EXISTS tickers (
                                       id INT PRIMARY KEY AUTO_INCREMENT,
    label VARCHAR(255) NOT NULL,
    value VARCHAR(50) NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );

CREATE TABLE password_reset_tokens (
                                       id INT AUTO_INCREMENT PRIMARY KEY,
                                       user_id INT NOT NULL,
                                       token VARCHAR(64) NOT NULL UNIQUE,
                                       expires_at DATETIME NOT NULL,
                                       created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                                       used_at DATETIME NULL DEFAULT NULL,
                                       ip_address VARCHAR(45) NULL DEFAULT NULL,
                                       user_agent TEXT NULL DEFAULT NULL,
                                       FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS subscriptions (
                                             id INT PRIMARY KEY AUTO_INCREMENT,
                                             amount FLOAT NOT NULL,
                                             plan VARCHAR(255) NOT NULL,
    status BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );

CREATE TABLE pending_users (
                               id INT AUTO_INCREMENT PRIMARY KEY,
                               user_ref VARCHAR(100) NOT NULL UNIQUE,
                               email VARCHAR(255) NOT NULL,
                               password_hash VARCHAR(255) NOT NULL,
                               first_name VARCHAR(100) NOT NULL,
                               last_name VARCHAR(100) NOT NULL,
                               phone_number VARCHAR(20) NOT NULL,
                               company_name VARCHAR(255),
                               address TEXT NOT NULL,
                               city VARCHAR(100) NOT NULL,
                               country VARCHAR(100) NOT NULL,
                               subscription_plan VARCHAR(50) NOT NULL,
                               amount DECIMAL(10,2) NOT NULL,
                               created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_renewAt ON user (renewAt);


SET GLOBAL event_scheduler = ON;

CREATE EVENT IF NOT EXISTS cancel_subscription_event
ON SCHEDULE EVERY 1 MINUTE
DO
UPDATE user
SET subscribed = FALSE
WHERE subscribed = TRUE
  AND cancelAt IS NOT NULL
  AND cancelAt <= NOW();


CREATE EVENT IF NOT EXISTS update_subscription_dates
ON SCHEDULE EVERY 1 MINUTE
DO
UPDATE user
SET
    subsUpdateAt = NOW(),
    renewAt = CASE
                  WHEN subsPlan = 'monthly' THEN DATE_ADD(NOW(), INTERVAL 1 MONTH)
                  WHEN subsPlan = 'quarterly' THEN DATE_ADD(NOW(), INTERVAL 3 MONTH)
                  WHEN subsPlan = 'annually' THEN DATE_ADD(NOW(), INTERVAL 1 YEAR)
                  ELSE renewAt
        END
WHERE subscribed = TRUE
  AND renewAt IS NOT NULL
  AND renewAt <= NOW()
  AND cancelled = FALSE;


CREATE EVENT IF NOT EXISTS expire_weekly_subscriptions
ON SCHEDULE EVERY 1 MINUTE
DO
UPDATE user
SET subscribed = FALSE
WHERE subsPlan = 'weekly'
  AND renewAt < NOW()
  AND subscribed = TRUE;


-- SET GLOBAL event_scheduler = ON;
--
-- CREATE EVENT IF NOT EXISTS auto_unsubscribe_expired_users
-- ON SCHEDULE EVERY 1 MINUTE
-- DO
--   UPDATE user
--   SET subscribed = FALSE
--   WHERE renewAt IS NOT NULL AND renewAt <= NOW() AND subscribed = TRUE;


--   SELECT 
--     EVENT_NAME,
--     LAST_EXECUTED,
--     STATUS,
--     INTERVAL_VALUE,
--     INTERVAL_FIELD
-- FROM 
--     information_schema.EVENTS
-- WHERE 
--     EVENT_SCHEMA = 'charts';