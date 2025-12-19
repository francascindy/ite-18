# Buy & Sell Stock Management System - API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require authentication via JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Endpoints Summary

### Authentication Endpoints
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/login` | User login (case-insensitive email) | No |
| POST | `/auth/register` | Customer registration | No |

### Product Endpoints
| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/products` | Get all products (with filters) | No | - |
| GET | `/products/categories` | Get all categories | No | - |
| GET | `/products/random` | Get random products | No | - |
| GET | `/products/:id` | Get single product | No | - |
| POST | `/products` | Create product | Yes | Admin |
| PUT | `/products/:id` | Update product | Yes | Admin |
| DELETE | `/products/:id` | Delete product | Yes | Admin |

### Order Endpoints
| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/orders` | Get all orders | Yes | - |
| GET | `/orders/:id` | Get single order | Yes | - |
| POST | `/orders` | Create order | Yes | Customer |
| PUT | `/orders/:id/status` | Update order status | Yes | Admin |
| DELETE | `/orders/:id` | Delete order | Yes | Admin |

### Cart Endpoints
| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/cart` | Get user's cart items | Yes | Customer |
| POST | `/cart` | Add item to cart | Yes | Customer |
| PUT | `/cart/:id` | Update cart item quantity | Yes | Customer |
| DELETE | `/cart/:id` | Remove item from cart | Yes | Customer |
| DELETE | `/cart` | Clear all cart items | Yes | Customer |

### User Endpoints
| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/users/me` | Get current user profile | Yes | - |
| GET | `/users/customers` | Get all customers | Yes | Admin |

### Health Check
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/health` | Check API status | No |

---

## Detailed Endpoint Documentation

### POST /api/auth/login
Authenticate user and receive JWT token. Email matching is case-insensitive.

**Request:**
```json
{
  "email": "admin@gmail.com",
  "password": "admin123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "admin@gmail.com",
    "name": "Admin User",
    "role": "admin"
  }
}
```

**Error (401):**
```json
{
  "error": "Invalid email or password"
}
```

---

### POST /api/auth/register
Register a new customer account. Only customer registration is allowed.

**Email Validation Rules:**
- Must end with `@gmail.com`
- Cannot start with "admin" (case-insensitive)

**Request:**
```json
{
  "email": "customer@gmail.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response (201):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 3,
    "email": "customer@gmail.com",
    "name": "John Doe",
    "role": "customer"
  }
}
```

**Error (400):**
```json
{
  "error": "Email must end with @gmail.com. Please use a Gmail address."
}
```

---

### GET /api/products
Retrieve all products with optional filtering.

**Query Parameters:**
- `category` (optional): Filter by category (e.g., "Sofa", "Chair", "Cabinet", "Lamp", etc.)
- `search` (optional): Search in product title and description

**Available Categories:** Sofa, Chair, Table, Bed, Cabinet, Lamp, Shelf, Mirror, Rug, Decor

**Example:** `/api/products?category=Sofa&search=modern`

**Response (200):**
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

---

### GET /api/products/categories
Get all unique product categories.

**Response (200):**
```json
["Sofa", "Chair", "Table", "Bed", "Cabinet", "Lamp", "Shelf", "Mirror", "Rug", "Decor"]
```

---

### GET /api/products/random
Get random products.

**Query Parameters:**
- `limit` (optional): Number of products to return (default: 15)

**Example:** `/api/products/random?limit=10`

---

### GET /api/products/:id
Get a single product by ID.

**Response (200):**
```json
{
  "id": 1,
  "title": "Modern Sofa Set",
  "description": "Comfortable 3-seater sofa...",
  "price": "1299.99",
  "category": "Sofa",
  "stock": 15
}
```

**Error (404):**
```json
{
  "error": "Product not found"
}
```

---

### POST /api/products
Create a new product (Admin only).

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Request:**
```json
{
  "name": "New Product",
  "description": "Product description",
  "price": 99.99,
  "category": "Chair",
  "stock": 10
}
```

**Response (201):**
```json
{
  "id": 13,
  "title": "New Product",
  "description": "Product description",
  "price": "99.99",
  "category": "Chair",
  "stock": 10
}
```

---

### PUT /api/products/:id
Update an existing product (Admin only).

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Request:** (all fields optional)
```json
{
  "name": "Updated Product Name",
  "price": 149.99,
  "stock": 20
}
```

---

### DELETE /api/products/:id
Delete a product (Admin only).

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response (200):**
```json
{
  "message": "Product deleted successfully"
}
```

---

### GET /api/orders
Get all orders. Returns user's orders for customers, all orders for admins.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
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

---

### GET /api/orders/:id
Get a single order by ID.

**Headers:**
```
Authorization: Bearer <token>
```

---

### POST /api/orders
Create a new order from cart items. Automatically decrements product stock.

**Headers:**
```
Authorization: Bearer <customer_token>
```

**Request:**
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

**Response (201):**
```json
{
  "id": 1,
  "user_id": 2,
  "total_amount": 1299.99,
  "status": "pending",
  "shipping_address": "123 Main St, City, 12345",
  "order_items": [...]
}
```

**Error (400):**
```json
{
  "error": "Insufficient stock for product 1. Available: 5"
}
```

---

### PUT /api/orders/:id/status
Update order status (Admin only). Enforces forward-only progression.

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Request:**
```json
{
  "status": "shipped"
}
```

**Valid Statuses:**
- `pending` → `shipped` → `in_transit` → `on_the_way_to_delivery_hub` → `arrive_at_delivery_hub` → `out_for_delivery` → `completed`
- `cancelled` (can be set from any status except `completed`)

**Status Rules:**
- Status can only progress forward (cannot go backward)
- `completed` and `cancelled` orders cannot be updated
- `cancelled` cannot be set if order is already `completed`

**Response (200):**
```json
{
  "id": 1,
  "status": "shipped",
  ...
}
```

**Error (400):**
```json
{
  "error": "Cannot move order status backward. You can only progress forward in the workflow."
}
```

---

### DELETE /api/orders/:id
Delete an order (Admin only).

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response (200):**
```json
{
  "message": "Order deleted successfully"
}
```

---

### GET /api/cart
Get all cart items for the authenticated user.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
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

---

### POST /api/cart
Add an item to cart. If item already exists, updates quantity.

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```json
{
  "product_id": 1,
  "quantity": 1
}
```

**Response (200):**
```json
{
  "message": "Item added to cart",
  "cart": [...]
}
```

---

### PUT /api/cart/:id
Update cart item quantity.

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```json
{
  "quantity": 3
}
```

**Response (200):**
```json
{
  "message": "Cart updated",
  "cart": [...]
}
```

---

### DELETE /api/cart/:id
Remove an item from cart.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Item removed from cart",
  "cart": [...]
}
```

---

### DELETE /api/cart
Clear all items from cart.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Cart cleared",
  "cart": []
}
```

---

### GET /api/users/me
Get current user's profile information.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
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

---

### GET /api/users/customers
Get all customer accounts (Admin only).

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response (200):**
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

---

### GET /api/health
Check if the API is running.

**Response (200):**
```json
{
  "status": "OK",
  "message": "Buy & Sell API is running"
}
```

---

## Error Handling

All errors return a JSON object with an `error` field:

```json
{
  "error": "Error message here"
}
```

### Common HTTP Status Codes:
- `200` - Success
- `201` - Created successfully
- `400` - Bad Request (validation errors, missing fields)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (resource doesn't exist)
- `500` - Internal Server Error

---

## System Architecture

```
Frontend (React) - Port 5172
    ↓ HTTP Requests
Backend API (Express.js) - Port 5000
    ↓ SQL Queries
MySQL Database (buyandsell2)
```

### Core Modules:
1. **User Authentication** - Login, registration, JWT tokens
2. **Product Management** - CRUD operations for products
3. **Order Management** - Create, view, update, delete orders
4. **Cart Management** - Database-backed shopping cart
5. **User Management** - Profile and customer management

---

## Database Schema

### Tables:
- **users** - User accounts and authentication
- **products** - Product catalog (175+ products across 10 categories)
- **orders** - Customer orders
- **order_items** - Order line items
- **cart_items** - User shopping cart items (database-backed)

### Relationships:
- One User can have Many Orders
- One Order can have Many Order Items
- One Product can be in Many Order Items
- One User can have Many Cart Items
- One Product can be in Many Cart Items

---

## Technologies Used

### Backend:
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL2** - Database driver
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variables

### Frontend:
- **React** - UI framework
- **React Router** - Routing
- **Vite** - Build tool

### Database:
- **MySQL** - Relational database

---

## Key Features

- **Database-Backed Cart**: Cart items stored in MySQL, persistent across sessions
- **Order Status Workflow**: Forward-only progression with 8 statuses
- **Email Validation**: Registration requires @gmail.com and cannot start with "admin"
- **Case-Insensitive Login**: Email matching works regardless of case
- **10 Product Categories**: Sofa, Chair, Table, Bed, Cabinet, Lamp, Shelf, Mirror, Rug, Decor
- **Automatic Stock Management**: Product stock decrements on order placement

---

## Default Accounts

**Admin Account:**
- Email: `admin@gmail.com` (case-insensitive)
- Password: `admin123`

---

## Deployment Notes

1. Set `NODE_ENV=production` in production
2. Use a strong `JWT_SECRET` in production
3. Configure CORS for your frontend domain
4. Use environment variables for all sensitive data
5. Set up proper database backups
6. Use HTTPS in production

---

## Where to Find API Documentation

1. **This File**: `frontend/API_DOCUMENTATION.md` - Complete API reference
2. **Backend README**: `backend/README.md` - Backend setup and API overview
3. **Frontend README**: `frontend/README.md` - Project overview and setup
4. **Route Files**: `backend/routes/*.js` - Actual endpoint implementations

---

## Support

For issues or questions, please refer to the main project README files or contact the development team.
