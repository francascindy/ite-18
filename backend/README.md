# Buy & Sell Stock Management System - Backend API

## Overview
This is the Node.js/Express backend API for the Buy & Sell Stock Management System. It provides RESTful endpoints for managing products, orders, cart items, users, and user authentication with role-based access control.

## Technologies Used
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Database Driver**: mysql2/promise

## Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Database Setup
1. Make sure MySQL is running on your system
2. Create a database named `buyandsell2` (or update the .env file)
   ```sql
   CREATE DATABASE buyandsell2;
   ```

3. **Create Database Tables**  ***NEW: Required for fresh database setup***
   - **Important**: Migrations alone won't work on a fresh database because `001-initial-schema.js` only checks existing tables, it doesn't create them.
   - **Use `run-schema.js`** to create all tables from `schema.sql`:
     ```bash
     node run-schema.js
     ```
   - This will create all required tables: `users`, `products`, `orders`, `order_items`, `cart_items`
   - **Alternative method** (MySQL command line):
     ```bash
     mysql -u root -p buyandsell2 < database\schema.sql
     ```

4. **Run Migrations** (Optional - for incremental schema updates)
   - Migrations are tracked in the `migrations/` folder
   - After running `schema.sql`, migrations can be used to apply updates
   - Note: Migrations check if they've already run and skip if executed

5. **Seed 100 Products**  ***IMPORTANT for new laptop setup***
   - After creating tables, seed products:
     ```bash
     node add-100-products.js
     ```
   - This inserts 100 products across 10 categories (Bed, Cabinet, Chair, Decor, Lamp, Mirror, Rug, Shelf, Sofa, Table)
   - Safe to run multiple times (skips existing products)

### 3. Environment Configuration
Create a `.env` file in the `backend` directory:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=buyandsell2
DB_PORT=3306

PORT=5000
NODE_ENV=development

JWT_SECRET=your-secret-key-change-this-in-production
```

### 4. Run the Server
```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

The server will run on `http://localhost:5000`

## API Endpoints

### Authentication

#### POST `/api/auth/login`
Login user and get JWT token. Supports case-insensitive email matching.

**Request Body:**
```json
{
  "email": "admin@gmail.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "email": "admin@gmail.com",
    "name": "Admin User",
    "role": "admin"
  }
}
```

#### POST `/api/auth/register`
Register a new customer account. Only customer registration is allowed.

**Email Validation Rules:**
- Must end with `@gmail.com`
- Cannot start with "admin" (case-insensitive)

**Request Body:**
```json
{
  "email": "customer@gmail.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": 2,
    "email": "customer@gmail.com",
    "name": "John Doe",
    "role": "customer"
  }
}
```

### Products

#### GET `/api/products`
Get all products. Supports query parameters:
- `category`: Filter by category (e.g., "Sofa", "Chair", "Cabinet", "Lamp", etc.)
- `search`: Search in title and description

**Available Categories:** Sofa, Chair, Table, Bed, Cabinet, Lamp, Shelf, Mirror, Rug, Decor

**Example:** `/api/products?category=Sofa&search=modern`

**Response:**
```json
[
  {
    "id": 1,
    "title": "Modern Sofa Set",
    "description": "Comfortable 3-seater sofa...",
    "price": "1299.99",
    "category": "Sofa",
    "stock": 15,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
]
```

#### GET `/api/products/categories`
Get all unique product categories.

**Response:**
```json
["Sofa", "Chair", "Table", "Bed", "Cabinet", "Lamp", "Shelf", "Mirror", "Rug", "Decor"]
```

#### GET `/api/products/:id`
Get a single product by ID.

#### POST `/api/products` (Admin only)
Create a new product.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "New Product",
  "description": "Product description",
  "price": 99.99,
  "category": "Chair",
  "stock": 10
}
```

#### PUT `/api/products/:id` (Admin only)
Update an existing product.

**Headers:** `Authorization: Bearer <token>`

**Request Body:** (all fields optional)
```json
{
  "name": "Updated Product Name",
  "price": 149.99,
  "stock": 20
}
```

#### DELETE `/api/products/:id` (Admin only)
Delete a product.

**Headers:** `Authorization: Bearer <token>`

### Orders

#### GET `/api/orders`
Get all orders. Returns user's orders for customers, all orders for admins.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
[
  {
    "id": 1,
    "user_id": 2,
    "total_amount": 1299.99,
    "status": "pending",
    "shipping_address": "123 Main St, City, 12345",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z",
    "user_name": "John Customer",
    "user_email": "customer@gmail.com",
    "order_items": [
      {
        "id": 1,
        "order_id": 1,
        "product_id": 1,
        "quantity": 1,
        "price": 1299.99,
        "name": "Modern Sofa Set",
        "category": "Sofa"
      }
    ]
  }
]
```

#### GET `/api/orders/:id`
Get a single order by ID.

**Headers:** `Authorization: Bearer <token>`

#### POST `/api/orders`
Create a new order. Automatically decrements product stock.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "items": [
    {
      "product_id": 1,
      "quantity": 2
    },
    {
      "product_id": 3,
      "quantity": 1
    }
  ],
  "shipping_address": "123 Main St, City, 12345"
}
```

#### PUT `/api/orders/:id/status` (Admin only)
Update order status. Enforces forward-only progression.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "status": "shipped"
}
```

**Valid statuses:** 
- `pending` → `shipped` → `in_transit` → `on_the_way_to_delivery_hub` → `arrive_at_delivery_hub` → `out_for_delivery` → `completed`
- `cancelled` (can be set from any status except `completed`)

**Status Rules:**
- Status can only progress forward (cannot go backward)
- `completed` and `cancelled` orders cannot be updated
- `cancelled` cannot be set if order is already `completed`

#### DELETE `/api/orders/:id` (Admin only)
Delete an order.

**Headers:** `Authorization: Bearer <token>`

### Cart

#### GET `/api/cart`
Get all cart items for the authenticated user.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
[
  {
    "id": 1,
    "name": "Modern Sofa Set",
    "price": 1299.99,
    "category": "Sofa",
    "description": "Comfortable 3-seater sofa...",
    "stock": 15,
    "quantity": 2,
    "cart_item_id": 1
  }
]
```

#### POST `/api/cart`
Add an item to cart. If item already exists, updates quantity.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "product_id": 1,
  "quantity": 1
}
```

#### PUT `/api/cart/:id`
Update cart item quantity.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "quantity": 3
}
```

#### DELETE `/api/cart/:id`
Remove an item from cart.

**Headers:** `Authorization: Bearer <token>`

#### DELETE `/api/cart`
Clear all items from cart.

**Headers:** `Authorization: Bearer <token>`

### Users

#### GET `/api/users/me`
Get current user's profile information.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "id": 1,
  "email": "admin@gmail.com",
  "name": "Admin User",
  "role": "admin",
  "created_at": "2024-01-01T00:00:00.000Z",
  "updated_at": "2024-01-01T00:00:00.000Z"
}
```

#### GET `/api/users/customers` (Admin only)
Get all customer accounts (buyers).

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
[
  {
    "id": 2,
    "email": "customer@gmail.com",
    "name": "John Doe",
    "role": "customer",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
]
```

### Health Check

#### GET `/api/health`
Check if the API is running.

**Response:**
```json
{
  "status": "OK",
  "message": "Buy & Sell API is running"
}
```

## Authentication

Most endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Error Responses

All errors follow this format:

```json
{
  "error": "Error message here"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Database Schema

### Users Table
- `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
- `email` (VARCHAR(255), UNIQUE)
- `password_hash` (VARCHAR(255))
- `name` (VARCHAR(255))
- `role` (ENUM: 'admin', 'buyer')
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Products Table
- `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
- `title` (VARCHAR(255))
- `description` (TEXT)
- `price` (DECIMAL(10, 2))
- `category` (VARCHAR(100))
- `stock` (INT)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Orders Table
- `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
- `user_id` (INT, FOREIGN KEY -> users.id)
- `total` (DECIMAL(10, 2))
- `status` (ENUM: 'pending', 'shipped', 'in_transit', 'on_the_way_to_delivery_hub', 'arrive_at_delivery_hub', 'out_for_delivery', 'completed', 'cancelled')
- `shipping_address` (TEXT)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Order Items Table
- `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
- `order_id` (INT, FOREIGN KEY -> orders.id)
- `product_id` (INT, FOREIGN KEY -> products.id)
- `quantity` (INT)
- `unit_price` (DECIMAL(10, 2))
- `created_at` (TIMESTAMP)

### Cart Items Table
- `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
- `user_id` (INT, FOREIGN KEY -> users.id)
- `product_id` (INT, FOREIGN KEY -> products.id)
- `quantity` (INT)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)
- UNIQUE KEY (user_id, product_id)

## Default Accounts

**Admin Account:**
- Email: `admin@gmail.com` (case-insensitive)
- Password: `admin123`
- Access: Full system access, product management, order management

## Migrations

The system uses a migration system to track database changes:

- `001-initial-schema.js` - Initial database schema
- `002-update-order-status-enum.js` - Updates order status ENUM with new statuses
- `003-create-cart-items-table.js` - Creates cart_items table
- `004-update-cart-items-table.js` - Updates cart_items table structure
- `005-update-admin-account.js` - Updates admin account credentials
- `006-add-sample-products.js` - Adds sample products

## Key Features

- **Database-Backed Cart**: Cart items are stored in MySQL database, not localStorage
- **Order Status Workflow**: Forward-only progression with strict validation
- **Email Validation**: Registration requires @gmail.com email and cannot start with "admin"
- **Case-Insensitive Login**: Email matching is case-insensitive
- **Role-Based Access Control**: Admin and Customer roles with different permissions
- **Automatic Stock Management**: Product stock automatically decrements on order placement
- **Category Management**: Dynamic category loading from database

## Notes

- Passwords are hashed using bcryptjs
- JWT tokens expire after 24 hours
- Product stock is automatically decremented when orders are created
- Order status can only be updated forward (or cancelled)
- Cart items persist across sessions (stored in database)
- Admin account is hardcoded (id: 0) for fallback authentication
