-- Script de Inicialización de Base de Datos para NicaSpot
-- Motor: MySQL (InnoDB para garantizar integridad referencial)
CREATE DATABASE IF NOT EXISTS nicaspot_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE nicaspot_db;

-- 1. Tabla de Usuarios
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(50) DEFAULT NULL,
  `role` ENUM('admin', 'user', 'auditor', 'customer') DEFAULT 'customer', -- admin: control total | user: dueño de negocio | auditor: solo lectura
  `status` ENUM('active', 'suspended') DEFAULT 'active',
  `profile_image_url` VARCHAR(255) DEFAULT NULL,
  `subscription` JSON DEFAULT NULL,
  `subscription_history` JSON DEFAULT NULL,
  `auth_token` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla de Paletas de Colores Personalizadas
CREATE TABLE `palettes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `primary_color` VARCHAR(20) DEFAULT '#000000',
  `secondary_color` VARCHAR(20) DEFAULT '#ffffff',
  `background_color` VARCHAR(20) DEFAULT '#f4f4f4',
  `text_color` VARCHAR(20) DEFAULT '#333333',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);

-- 3. Tabla de Catálogos
CREATE TABLE `catalogs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `palette_id` INT DEFAULT NULL,
  `title` VARCHAR(200) NOT NULL,
  `description` TEXT,
  `cover_image_url` VARCHAR(255),
  `logo_url` VARCHAR(255),
  `is_public` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`palette_id`) REFERENCES `palettes`(`id`) ON DELETE SET NULL
);

-- 4. Tabla de Categorías (por Catálogo)
CREATE TABLE `categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `catalog_id` INT NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`catalog_id`) REFERENCES `catalogs`(`id`) ON DELETE CASCADE
);

-- 5. Tabla de Productos
CREATE TABLE `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `catalog_id` INT NOT NULL,
  `category_id` INT NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `description` TEXT,
  `price` DECIMAL(10, 2) NOT NULL,
  `original_price` DECIMAL(10, 2) DEFAULT NULL,
  `is_offer` BOOLEAN DEFAULT FALSE,
  `offer_price` DECIMAL(10, 2) DEFAULT NULL,
  `status` ENUM('available', 'out_of_stock', 'hidden') DEFAULT 'available',
  `image_url` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`catalog_id`) REFERENCES `catalogs`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE CASCADE
);

-- 6. Tabla de Galería de Productos (multi-imágenes)
CREATE TABLE `product_gallery` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
);

-- 7. Tabla de Reseñas de Productos
CREATE TABLE `product_reviews` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT NOT NULL,
  `user_name` VARCHAR(150),
  `rating` INT CHECK (rating >= 1 AND rating <= 5),
  `text` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
);

-- 8. Tabla de Pedidos / Órdenes
CREATE TABLE `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT DEFAULT NULL, /* Quien hace el pedido, puede ser null si es invitado */
  `catalog_id` INT NOT NULL,
  `status` ENUM('pending', 'processing', 'completed', 'cancelled') DEFAULT 'pending',
  `total_amount` DECIMAL(10,2) NOT NULL,
  `customer_name` VARCHAR(150),
  `customer_phone` VARCHAR(50),
  `customer_address` TEXT,
  `order_details` JSON, /* Para guardar el carrito en crudo */
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`catalog_id`) REFERENCES `catalogs`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
);

-- 9. Tabla de Notificaciones
CREATE TABLE `notifications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `message` TEXT NOT NULL,
  `type` VARCHAR(50) DEFAULT 'info',
  `is_read` BOOLEAN DEFAULT FALSE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);

-- 10. Tabla de Temas Globales
CREATE TABLE `themes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `css_variables` JSON NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 11. Tabla de Animated Books
CREATE TABLE `animated_books` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(200) NOT NULL,
  `content` TEXT,
  `cover_url` VARCHAR(255),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 12. Tabla de Configuraciones
CREATE TABLE `store_settings` (
  `user_id` INT PRIMARY KEY,
  `settings` JSON,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);

-- 13. Tabla de Configuraciones de la Plataforma (Superadmin)
CREATE TABLE `platform_settings` (
  `setting_key` VARCHAR(100) PRIMARY KEY,
  `setting_value` TEXT,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 14. Tabla de Blog Categories
CREATE TABLE `blog_categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `slug` VARCHAR(150) NOT NULL UNIQUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 15. Tabla de Blog Posts
CREATE TABLE `blog_posts` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NOT NULL UNIQUE,
  `excerpt` TEXT,
  `content` LONGTEXT,
  `cover_image` VARCHAR(255),
  `category_id` INT DEFAULT NULL,
  `is_published` BOOLEAN DEFAULT FALSE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`category_id`) REFERENCES `blog_categories`(`id`) ON DELETE SET NULL
);

-- ==========================================
-- CREACIÓN DE USUARIO ADMINISTRADOR SUPERIOR
-- (La contraseña debe estar hasheada. Usando 'admin123' como ejemplo 
--  con bcrypt generico aproximado, cambiar en producción)
-- ==========================================

INSERT INTO `users` (`name`, `email`, `password_hash`, `role`)
VALUES (
  'Administrador Principal',
  'admin@nicaspot.com',
  '$2y$10$wT5dYj0y0y2yN//Z.z1cR.q9yE3KofS/TIs.9ApeM0F1z6sX0S0/S', -- Equivale a 'admin123' aprox, o usa password_hash() en php
  'admin'
);

-- Usuario Auditor de ejemplo (acceso de solo lectura a paneles administrativos y logs)
INSERT INTO `users` (`name`, `email`, `password_hash`, `role`)
VALUES (
  'Auditor',
  'auditor@nicaspot.com',
  '$2y$10$wT5dYj0y0y2yN//Z.z1cR.q9yE3KofS/TIs.9ApeM0F1z6sX0S0/S', -- misma contraseña de ejemplo; cambiar en producción
  'auditor'
);
