-- Extension para el Page Builder Avanzado (Estilo Elementor)
USE nicaspot_db;

-- 1. Actualización de la tabla catalogs para soportar estados y temas
ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS uuid VARCHAR(36) UNIQUE AFTER user_id;
ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS slug VARCHAR(255) UNIQUE AFTER name;
ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS layout_data JSON DEFAULT NULL;
ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS global_styles JSON DEFAULT NULL;
ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS theme_id INT DEFAULT NULL;
ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS status ENUM('draft', 'scheduled', 'published', 'archived') DEFAULT 'draft';
ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMP NULL;
ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS published_at TIMESTAMP NULL;
ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS views INT DEFAULT 0;
ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS is_template BOOLEAN DEFAULT FALSE;
ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS template_category VARCHAR(100);

-- Si theme_id ya existiera como fk en themes, esto lo maneja, pero nos aseguramos que themes existe antes de asignar fk.
-- La tabla themes (temas globales) ya existía en un esquema anterior pero la reforzamos
CREATE TABLE IF NOT EXISTS themes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT DEFAULT NULL, -- NULL si es un tema de sistema predefinido
  name VARCHAR(255) NOT NULL,
  theme_data JSON NOT NULL,
  is_predefined BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Ahora sí agregamos la foreign key al catalog
-- ALTER TABLE catalogs ADD CONSTRAINT fk_theme FOREIGN KEY (theme_id) REFERENCES themes(id) ON DELETE SET NULL;

-- 2. Historial de Versiones
CREATE TABLE IF NOT EXISTS catalog_versions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  catalog_id INT NOT NULL,
  version_number INT NOT NULL,
  layout_data JSON NOT NULL,
  global_styles JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (catalog_id) REFERENCES catalogs(id) ON DELETE CASCADE
);

-- 3. Plantillas de Bloques
CREATE TABLE IF NOT EXISTS block_templates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  block_data JSON NOT NULL,
  category VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Selección manual de productos para el grid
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

-- 5. Medios Profesionales
CREATE TABLE IF NOT EXISTS media (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  filename VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  thumbnail_path VARCHAR(500),
  medium_path VARCHAR(500),
  file_size INT,
  mime_type VARCHAR(100),
  alt_text VARCHAR(255),
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 6. Roles y Permisos (Admin / Usuario / Auditor)
-- Se añade el rol `auditor` (solo lectura de paneles administrativos y logs).
-- Se listan todos los valores conocidos para no perder datos existentes.
ALTER TABLE users
  MODIFY COLUMN role ENUM('superadmin', 'admin', 'user', 'auditor', 'customer') DEFAULT 'customer';

-- Usuario Auditor de ejemplo (idempotente)
INSERT INTO users (name, email, password_hash, role, status)
SELECT 'Auditor', 'auditor@nicaspot.com',
       '$2y$10$wT5dYj0y0y2yN//Z.z1cR.q9yE3KofS/TIs.9ApeM0F1z6sX0S0/S', 'auditor', 'active'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'auditor@nicaspot.com');
