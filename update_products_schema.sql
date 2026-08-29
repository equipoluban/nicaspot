USE nicaspot_db;

-- Añadir user_id a products y hacer catalog_id opcional
ALTER TABLE products ADD COLUMN user_id INT;
ALTER TABLE products MODIFY COLUMN catalog_id INT NULL;

-- Llenar user_id basándose en el catalog_id
UPDATE products p 
JOIN catalogs c ON p.catalog_id = c.id
SET p.user_id = c.user_id;

-- Si había productos sin catalog_id, quizás se queden con user_id null. 
-- Lo ideal es forzar NOT NULL después, pero lo dejaremos así por seguridad.
