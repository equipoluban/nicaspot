USE nicaspot_db;

ALTER TABLE catalogs 
  CHANGE COLUMN title name VARCHAR(255) NOT NULL,
  ADD COLUMN layout_data JSON,
  ADD COLUMN uuid VARCHAR(36) UNIQUE,
  ADD COLUMN slug VARCHAR(255) UNIQUE,
  ADD COLUMN global_styles JSON,
  ADD COLUMN status ENUM('draft', 'published', 'archived') DEFAULT 'draft',
  ADD COLUMN published_at TIMESTAMP NULL;

UPDATE catalogs SET uuid = UUID() WHERE uuid IS NULL;
ALTER TABLE catalogs MODIFY COLUMN uuid VARCHAR(36) UNIQUE NOT NULL;

CREATE TABLE IF NOT EXISTS catalog_product_selections (
  id INT AUTO_INCREMENT PRIMARY KEY,
  catalog_id INT NOT NULL,
  product_id INT NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (catalog_id) REFERENCES catalogs(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  UNIQUE KEY unique_selection (catalog_id, product_id)
);
