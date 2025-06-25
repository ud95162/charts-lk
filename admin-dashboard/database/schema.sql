CREATE DATABASE IF NOT EXISTS charts;

USE charts;

CREATE TABLE IF NOT EXISTS user (
                                    id INT PRIMARY KEY AUTO_INCREMENT,
                                    email VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    firstname VARCHAR(100),
    lastname VARCHAR(100),
    phoneNumber VARCHAR(20),
    companyName VARCHAR(255),
    address TEXT,
    city VARCHAR(100),
    country VARCHAR(100),
    role VARCHAR(50),
    subsUpdateAt DATETIME,
    renewAt DATETIME,
    subsPlan ENUM('weekly', 'monthly', 'annually'),
    subscribed BOOLEAN,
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


SET GLOBAL event_scheduler = ON;

CREATE EVENT IF NOT EXISTS auto_unsubscribe_expired_users
ON SCHEDULE EVERY 1 MINUTE
DO
  UPDATE user
  SET subscribed = FALSE
  WHERE renewAt IS NOT NULL AND renewAt <= NOW() AND subscribed = TRUE;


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