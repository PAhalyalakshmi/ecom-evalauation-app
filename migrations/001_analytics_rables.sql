CREATE TABLE IF NOT EXISTS product_trends (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NULL,
    action_type ENUM('CREATED', 'UPDATED', 'DELETED', 'SNAPSHOT') NOT NULL DEFAULT 'CREATED',
    total_products INT NOT NULL DEFAULT 0,
    recorded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_recorded_at (recorded_at)
);

CREATE TABLE IF NOT EXISTS visitor_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ip_address VARCHAR(45) NOT NULL,
    user_agent TEXT NULL,
    path VARCHAR(255) NOT NULL,
    visited_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_visited_at (visited_at)
);