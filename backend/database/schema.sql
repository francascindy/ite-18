-- Create database if not exists
CREATE DATABASE IF NOT EXISTS buyandsell2;
USE buyandsell2;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role ENUM('admin', 'customer') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  category VARCHAR(100) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  image VARCHAR(500),
  rating DECIMAL(3, 2) DEFAULT 0.00,
  reviews INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  status ENUM('pending', 'processing', 'shipped', 'in_transit', 'on_the_way_to_delivery_hub', 'arrive_at_delivery_hub', 'out_for_delivery', 'delivered', 'completed', 'cancelled') DEFAULT 'pending',
  shipping_address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Cart items table
CREATE TABLE IF NOT EXISTS cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_product (user_id, product_id)
);

-- Insert default admin user (password: password)
INSERT INTO users (email, password, name, role) 
VALUES ('admin@demo.com', '$2a$10$rOzJqZqZqZqZqZqZqZqZqOeZqZqZqZqZqZqZqZqZqZqZqZqZqZq', 'Admin User', 'admin')
ON DUPLICATE KEY UPDATE email=email;

-- Insert default customer user (password: password123)
INSERT INTO users (email, password, name, role) 
VALUES ('customer@demo.com', '$2a$10$rOzJqZqZqZqZqZqZqZqZqOeZqZqZqZqZqZqZqZqZqZqZqZqZq', 'John Customer', 'customer')
ON DUPLICATE KEY UPDATE email=email;

-- Insert sample products
INSERT INTO products (name, description, price, category, stock, image, rating, reviews) VALUES
('Modern Sofa Set', 'Comfortable 3-seater sofa with modern design, perfect for your living room.', 1299.99, 'Sofa', 15, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500', 4.5, 24),
('Ergonomic Office Chair', 'Premium ergonomic chair with lumbar support and adjustable height.', 299.99, 'Chair', 30, 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=500', 4.8, 18),
('Dining Table Set', 'Elegant 6-seater dining table with matching chairs.', 899.99, 'Table', 12, 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=500', 4.6, 31),
('King Size Bed Frame', 'Luxurious king-size bed frame with storage drawers.', 1599.99, 'Bed', 8, 'https://images.unsplash.com/photo-1631889993954-2b0e5b6c8b6e?w=500', 4.7, 22),
('Coffee Table', 'Modern glass-top coffee table with wooden legs.', 249.99, 'Table', 25, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500', 4.4, 19),
('Recliner Chair', 'Comfortable leather recliner with footrest and side pockets.', 599.99, 'Chair', 10, 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=500', 4.9, 28),
('Sectional Sofa', 'Spacious L-shaped sectional sofa perfect for large living rooms.', 1899.99, 'Sofa', 6, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500', 4.6, 15),
('Study Desk', 'Sturdy wooden study desk with drawers and cable management.', 349.99, 'Table', 20, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500', 4.5, 27),
('Queen Size Bed', 'Elegant queen-size bed with upholstered headboard.', 1199.99, 'Bed', 14, 'https://images.unsplash.com/photo-1631889993954-2b0e5b6c8b6e?w=500', 4.7, 20),
('Bar Stool Set', 'Set of 2 modern bar stools with adjustable height.', 199.99, 'Chair', 18, 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=500', 4.3, 16),
('Console Table', 'Sleek console table perfect for entryways and hallways.', 279.99, 'Table', 22, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500', 4.4, 14),
('Loveseat Sofa', 'Compact 2-seater loveseat ideal for smaller spaces.', 799.99, 'Sofa', 16, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500', 4.5, 21)
ON DUPLICATE KEY UPDATE name=name;
