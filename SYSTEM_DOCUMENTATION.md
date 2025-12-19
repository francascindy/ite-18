# Buy & Sell - Stock Management System

## Project Overview
Buy & Sell is a full-stack e-commerce stock management system with role-based access control. It uses a Node.js/Express API backend and a React frontend with Vite.

## Project Name
**Buy & Sell** - Professional E-Commerce Stock Management Platform

## Technology Stack

### Backend
- **Framework**: Express.js 4.18.2
- **Runtime**: Node.js
- **Authentication**: JSON Web Tokens (JWT) 9.0.2
- **Database**: MySQL
- **Database Driver**: mysql2 3.6.5
- **Password Hashing**: bcryptjs 2.4.3
- **Environment Variables**: dotenv 16.3.1
- **CORS**: cors 2.8.5

### Frontend
- **Framework**: React 19.2.0
- **Build Tool**: Vite 7.2.4
- **Routing**: React Router DOM 7.10.1
- **Styling**: CSS3 (Custom)
- **HTTP Client**: Fetch API (Native)

### Development Tools
- **npm**: Node.js package management
- **nodemon**: Auto-reload for development
- **ESLint**: Code linting

## Architecture

### System Architecture
- **Backend**: Express REST API on `http://localhost:5000/api`
- **Frontend**: React SPA on `http://localhost:5172`
- **Communication**: HTTP/HTTPS with Bearer token authentication
- **Storage**: MySQL database for all data persistence

### Authentication Flow
1. User registers/logs in via `/api/auth/register` or `/api/auth/login`
2. Backend returns a JWT token
3. Frontend stores token in `localStorage` as part of user object
4. All subsequent requests include `Authorization: Bearer <token>` header
5. Token validated on protected routes via `authenticateToken` middleware
6. Role-based access enforced via `requireAdmin` middleware

## Database Schema

### Tables

#### 1. users
- Primary authentication table
- Fields: `id` (PK), `email` (UNIQUE), `password_hash`, `name`, `role`, `created_at`, `updated_at`
- Roles: `admin`, `buyer` (mapped to `customer` in frontend)
- Indexes: `email` (unique)

#### 2. products
- Product catalog/inventory
- Fields: `id` (PK), `title`, `description`, `price`, `category`, `stock`, `created_at`, `updated_at`
- Categories: Sofa, Chair, Table, Bed, Cabinet, Lamp, Shelf, Mirror, Rug, Decor
- Relationship: One-to-many with `order_items` and `cart_items`

#### 3. orders
- Order transactions
- Fields: `id` (PK), `user_id` (FK), `total`, `status`, `shipping_address`, `created_at`, `updated_at`
- Status values: `pending`, `shipped`, `in_transit`, `on_the_way_to_delivery_hub`, `arrive_at_delivery_hub`, `out_for_delivery`, `completed`, `cancelled`
- Relationships:
  - Belongs to `users`
  - Has many `order_items`

#### 4. order_items
- Order line items
- Fields: `id` (PK), `order_id` (FK), `product_id` (FK), `quantity`, `unit_price`, `created_at`
- Relationships:
  - Belongs to `orders`
  - Belongs to `products`

#### 5. cart_items
- Shopping cart items (database-backed)
- Fields: `id` (PK), `user_id` (FK), `product_id` (FK), `quantity`, `created_at`, `updated_at`
- Unique constraint: `(user_id, product_id)`
- Relationships:
  - Belongs to `users`
  - Belongs to `products`

## API Endpoints

### Authentication Endpoints
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/login` | Login user (case-insensitive email) | No |
| POST | `/api/auth/register` | Register new customer account | No |

### Product Endpoints
| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| GET | `/api/products` | List all products (with filters) | No | - |
| GET | `/api/products/categories` | Get all categories | No | - |
| GET | `/api/products/random` | Get random products | No | - |
| GET | `/api/products/:id` | Get product details | No | - |
| POST | `/api/products` | Create new product | Yes | admin |
| PUT | `/api/products/:id` | Update product | Yes | admin |
| DELETE | `/api/products/:id` | Delete product | Yes | admin |

### Order Endpoints
| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| GET | `/api/orders` | List orders (filtered by role) | Yes | Any |
| GET | `/api/orders/:id` | Get order details | Yes | Any |
| POST | `/api/orders` | Create new order | Yes | customer |
| PUT | `/api/orders/:id/status` | Update order status | Yes | admin |
| DELETE | `/api/orders/:id` | Delete order | Yes | admin |

### Cart Endpoints
| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| GET | `/api/cart` | Get user's cart items | Yes | customer |
| POST | `/api/cart` | Add item to cart | Yes | customer |
| PUT | `/api/cart/:id` | Update cart item quantity | Yes | customer |
| DELETE | `/api/cart/:id` | Remove item from cart | Yes | customer |
| DELETE | `/api/cart` | Clear all cart items | Yes | customer |

### User Endpoints
| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| GET | `/api/users/me` | Get current user profile | Yes | Any |
| GET | `/api/users/customers` | List all customers | Yes | admin |

### Health Check
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/health` | Check API status | No |

## User Roles & Permissions

### Customer (Buyer)
- Register account (email must end with @gmail.com, cannot start with "admin")
- Browse products with category filters
- Search products with Filter/Clear buttons
- Add items to cart
- View and manage cart
- Place orders
- View own orders
- Track order status
- View order history (completed/cancelled)
- Manage own profile
- View account settings

### Admin
- All customer permissions (theoretically)
- Full product management (CRUD)
- View all orders
- Update order status (forward-only workflow)
- View order history
- View product stock dashboard
- View buyer list
- Manage system settings
- View account settings

## Frontend Structure

### Pages (frontend/src/pages/)

#### Public Pages
1. **Home** (`Home.jsx`)
   - Landing page with hero section
   - Featured products display
   - Features section
   - Links to login

2. **Login** (`Login.jsx`)
   - User login form
   - Customer registration form
   - Email validation (must end with @gmail.com)
   - Password strength validation
   - Role-based redirects after login

#### Admin Pages
3. **Admin Dashboard** (`AdminDashboard.jsx`)
   - Product management with pagination (15 items/page)
   - Statistics overview (total products, stock, value, categories)
   - Add/Edit/Delete products
   - Dynamic category dropdown
   - Links to other admin dashboards

4. **Admin Orders** (`AdminOrders.jsx`)
   - Active orders management
   - Order status updates (forward-only workflow)
   - Order details view
   - Filter by status

5. **Admin Order History** (`AdminOrderHistory.jsx`)
   - Completed and cancelled orders
   - Pagination (15 items/page)
   - Order statistics
   - Auto-refresh every 5 seconds

6. **Admin Product Stock** (`AdminProductStock.jsx`)
   - Stock level monitoring
   - Status indicators (Available, Low Stock, Out of Stock)
   - Stock management

7. **Admin Buyer List** (`AdminBuyerList.jsx`)
   - List all registered customers
   - Pagination (10 items/page)
   - Customer details view
   - Auto-refresh every 5 seconds

8. **Admin Settings** (`AdminSettings.jsx`)
   - View account information
   - Email, name, role display
   - Account creation date

#### Customer Pages
9. **Customer Dashboard** (`CustomerDashboard.jsx`)
   - Featured products display
   - Quick access to products
   - Cart count display
   - Product statistics

10. **Customer Products** (`CustomerProducts.jsx`)
    - Browse all products
    - Category filtering
    - Search with Filter/Clear buttons
    - Pagination (9 items/page)
    - Product cards with add to cart

11. **Product Detail** (`ProductDetail.jsx`)
    - Individual product view
    - Add to cart functionality
    - Product information display

12. **Customer Cart** (`CustomerCart.jsx`)
    - View cart items
    - Update quantities
    - Remove items
    - Proceed to checkout
    - Cart total calculation

13. **Customer Checkout** (`CustomerCheckout.jsx`)
    - Order placement form
    - Shipping address input
    - Order summary
    - Place order functionality

14. **Customer Orders** (`CustomerOrders.jsx`)
    - View active orders
    - Order status tracking
    - Order details

15. **Customer Order History** (`CustomerOrderHistory.jsx`)
    - Completed and cancelled orders
    - Order details and status
    - Order date display

16. **Customer Settings** (`CustomerSettings.jsx`)
    - View account information
    - Email, name, role display
    - Account creation date

### Components (frontend/src/components/)

1. **Navbar** (`Navbar.jsx`)
   - Navigation menu
   - Role-based menu items
   - User info display
   - Logout functionality
   - Responsive mobile menu

2. **ProductCard** (`ProductCard.jsx`)
   - Product display card
   - Add to cart button
   - Product information display

3. **ProductCardDisplay** (`ProductCardDisplay.jsx`)
   - Alternative product card layout
   - Used in dashboard displays

4. **ProtectedRoute** (`ProtectedRoute.jsx`)
   - Route protection wrapper
   - Role-based access control
   - Redirects unauthorized users

5. **LoadingScreen** (`LoadingScreen.jsx`)
   - Loading indicator component
   - Customizable message

6. **MessageModal** (`MessageModal.jsx`)
   - Success/error message display
   - Auto-close functionality
   - Modal overlay

7. **ConfirmModal** (`ConfirmModal.jsx`)
   - Confirmation dialog
   - Yes/No buttons
   - Used for delete operations

8. **CheckoutModal** (`CheckoutModal.jsx`)
   - Checkout confirmation modal
   - Order summary display

### Context Providers (frontend/src/context/)

1. **AuthContext** (`AuthContext.jsx`)
   - User authentication state
   - Login/logout functions
   - Role checking utilities
   - Token management

2. **CartContext** (`CartContext.jsx`)
   - Cart state management
   - Database-backed cart operations
   - Add/remove/update cart items
   - Cart totals calculation

3. **OrdersContext** (`OrdersContext.jsx`)
   - Order state management
   - Order fetching utilities

### Services (frontend/src/services/)

1. **api.js**
   - API request helper functions
   - Token management
   - API endpoint definitions:
     - `authAPI`: Login, register
     - `productsAPI`: Product CRUD, categories, random
     - `ordersAPI`: Order CRUD, status updates
     - `cartAPI`: Cart operations
     - `usersAPI`: Profile, customers list

## Project File Structure

```
ITE 18 Cindy/
├── backend/
│   ├── config/
│   │   └── database.js          # Database connection pool
│   ├── database/
│   │   └── schema.sql           # Database schema (reference)
│   ├── middleware/
│   │   └── auth.js              # Authentication & authorization middleware
│   ├── migrations/
│   │   ├── 001-initial-schema.js
│   │   ├── 002-update-order-status-enum.js
│   │   ├── 003-create-cart-items-table.js
│   │   ├── 004-update-cart-items-table.js
│   │   ├── 005-update-admin-account.js
│   │   └── 006-add-sample-products.js
│   ├── routes/
│   │   ├── auth.js              # Authentication routes
│   │   ├── products.js           # Product CRUD routes
│   │   ├── orders.js             # Order management routes
│   │   ├── cart.js               # Cart management routes
│   │   └── users.js              # User/profile routes
│   ├── .env                      # Environment variables
│   ├── server.js                 # Express server entry point
│   ├── package.json
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── components/           # Reusable components
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProductCard.jsx
│   │   │   ├── ProductCardDisplay.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── LoadingScreen.jsx
│   │   │   ├── MessageModal.jsx
│   │   │   ├── ConfirmModal.jsx
│   │   │   └── CheckoutModal.jsx
│   │   ├── context/              # React Context providers
│   │   │   ├── AuthContext.jsx
│   │   │   ├── CartContext.jsx
│   │   │   └── OrdersContext.jsx
│   │   ├── pages/                # Page components
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AdminOrders.jsx
│   │   │   ├── AdminOrderHistory.jsx
│   │   │   ├── AdminProductStock.jsx
│   │   │   ├── AdminBuyerList.jsx
│   │   │   ├── AdminSettings.jsx
│   │   │   ├── CustomerDashboard.jsx
│   │   │   ├── CustomerProducts.jsx
│   │   │   ├── ProductDetail.jsx
│   │   │   ├── CustomerCart.jsx
│   │   │   ├── CustomerCheckout.jsx
│   │   │   ├── CustomerOrders.jsx
│   │   │   ├── CustomerOrderHistory.jsx
│   │   │   └── CustomerSettings.jsx
│   │   ├── services/
│   │   │   └── api.js            # API service layer
│   │   ├── App.jsx               # Main app component
│   │   ├── App.css
│   │   ├── main.jsx              # React entry point
│   │   └── index.css
│   ├── public/
│   │   └── vite.svg
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   ├── README.md
│   └── API_DOCUMENTATION.md
└── SYSTEM_DOCUMENTATION.md       # This file
```

## Key Features

### Product Management
- CRUD operations (Admin only)
- 10 product categories (Sofa, Chair, Table, Bed, Cabinet, Lamp, Shelf, Mirror, Rug, Decor)
- Dynamic category loading from database
- Stock management
- Price management
- Product search and filtering
- Pagination (15 items/page on admin dashboard)
- 175+ products in database

### Order Management
- Order creation from cart (Customer)
- Order status workflow (8 statuses)
- Forward-only status progression
- Status values: `pending` → `shipped` → `in_transit` → `on_the_way_to_delivery_hub` → `arrive_at_delivery_hub` → `out_for_delivery` → `completed`
- Cancellation support (cannot cancel completed orders)
- Order history tracking
- Automatic stock decrement on order placement
- Order filtering (active vs completed/cancelled)

### Cart Management
- Database-backed cart (persistent across sessions)
- Add/remove items
- Update quantities
- Cart synchronization
- Real-time totals
- Per-item checkout support

### User Management
- Customer registration with email validation
- Email must end with @gmail.com
- Email cannot start with "admin" (case-insensitive)
- Case-insensitive login
- Profile viewing
- Account information display

### Admin Dashboards
- Product Dashboard: Full CRUD with pagination
- Orders Dashboard: Active orders management
- Order History: Completed/cancelled orders
- Product Stock: Stock level monitoring
- Buyer List: Customer management
- Settings: Account information

### Customer Dashboards
- Dashboard: Featured products
- Products: Browse with filters and search
- Cart: Shopping cart management
- Orders: Active order tracking
- Order History: Completed/cancelled orders
- Settings: Account information

## Setup Instructions

### Prerequisites
- **Node.js** (v18 or higher)
- **MySQL** (v8.0 or higher)
- **npm** package manager

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Database Setup**
   - Ensure MySQL is running
   - Create database: `CREATE DATABASE buyandsell2;`
   - **IMPORTANT**: Use `run-schema.js` to create all tables (migrations alone won't work on a fresh database)

4. **Configure Environment Variables**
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

5. **Create Database Tables**  ***NEW: Use `run-schema.js` for fresh database setup***
   - **Why**: Migrations (`001-initial-schema.js`, etc.) check existing tables but don't create them. On a fresh database, you need to create tables first.
   - **Solution**: Use `run-schema.js` which reads `database/schema.sql` and creates all tables:
     ```bash
     node run-schema.js
     ```
   - This script will:
     - Create the database if it doesn't exist
     - Create all tables from `schema.sql` (users, products, orders, order_items, cart_items)
     - Show you which tables were created
   - **Alternative**: You can also use MySQL command line:
     ```bash
     mysql -u root -p buyandsell2 < database\schema.sql
     ```

6. **Run Migrations** (Optional - for schema updates)
   - Migrations are tracked in `migrations/` folder
   - After running `schema.sql`, migrations can be used to apply incremental updates
   - Note: `001-initial-schema.js` only checks tables, it doesn't create them on a fresh DB

7. **Seed 100 Products (for fresh database)**  ***IMPORTANT when setting up on a new laptop***
   - Script file: `backend/add-100-products.js`
   - Purpose: Insert **100 products** across **10 categories** (Bed, Cabinet, Chair, Decor, Lamp, Mirror, Rug, Shelf, Sofa, Table) into an **empty** `products` table.
   - Safe behavior: For each product it checks by `title` and **skips** if it already exists, so it can be run more than once without duplicating data.
   - **Recommended usage on a new machine with a fresh `buyandsell2` DB:**
     ```bash
     cd backend
     node add-100-products.js
     ```
   - This ensures the admin and customer dashboards both have a consistent set of 100 products/categories, even on a brand new database.

7. **Start Backend Server**
   ```bash
   npm run dev    # Development mode with nodemon
   # or
   npm start      # Production mode
   ```
   Backend will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API URL** (Optional)
   Create a `.env` file in the `frontend` directory:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
   If not set, defaults to `http://localhost:5000/api`

4. **Start Frontend Development Server**
   ```bash
   npm run dev
   ```
   Frontend will run on `http://localhost:5172`

## Default Test Accounts

**Admin Account:**
- Email: `admin@gmail.com` (case-insensitive)
- Password: `admin123`
- Access: Full system access

**Customer Registration:**
- Customers can register new accounts
- Email must end with `@gmail.com`
- Email cannot start with "admin"
- Password strength validation

## Security Features

- JWT token authentication
- Password hashing (bcryptjs)
- Role-based middleware protection
- CORS configuration
- Input validation on all endpoints
- SQL injection protection (parameterized queries)
- XSS protection (React's built-in escaping)
- Email validation rules
- Case-insensitive email matching

## Design System

### Color Palette
- **Primary Purple**: `#667eea` (gradient start)
- **Secondary Purple**: `#764ba2` (gradient end)
- **Primary Pink**: `#f093fb` (gradient start)
- **Secondary Red**: `#f5576c` (gradient end)
- **Dark Gray**: `#333` (text)
- **Light Gray**: `#f8f9fa` (backgrounds)
- **White**: `#FFFFFF` (cards, backgrounds)

### Typography
- **Font Family**: System fonts (sans-serif)
- **H1**: 2.5rem (40px)
- **H2**: 1.8rem (28.8px)
- **Body**: 1rem (16px)
- **Small**: 0.875rem (14px)

### UI Components
- **Buttons**: Gradient backgrounds, rounded corners
- **Cards**: White background, shadow, rounded corners
- **Modals**: Overlay with centered content
- **Forms**: Clean input fields with labels
- **Tables**: Striped rows, hover effects
- **Pagination**: Numbered pages with Previous/Next buttons

## Order Status Workflow

### Status Progression
1. **pending** - Order created, awaiting processing
2. **shipped** - Order has been shipped
3. **in_transit** - Order is in transit
4. **on_the_way_to_delivery_hub** - En route to delivery hub
5. **arrive_at_delivery_hub** - Arrived at delivery hub
6. **out_for_delivery** - Out for final delivery
7. **completed** - Order delivered successfully
8. **cancelled** - Order cancelled (can be set from any status except completed)

### Status Rules
- Status can only progress forward (cannot go backward)
- `completed` and `cancelled` orders cannot be updated
- `cancelled` cannot be set if order is already `completed`
- Admin can update status through forward progression only

## API Response Format

### Success Response
```json
{
  "id": 1,
  "field": "value",
  ...
}
```

### Error Response
```json
{
  "error": "Error message here"
}
```

### Common HTTP Status Codes
- `200` - Success
- `201` - Created successfully
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

## Development Notes

- Backend and frontend run on separate ports (5000 and 5172)
- Both servers must be running for full functionality
- Cart is database-backed (not localStorage)
- All data is fetched from MySQL database
- Migrations track database schema changes
- Email validation enforced on both frontend and backend
- Case-insensitive email matching for login

## Future Enhancements

- Product image upload
- Advanced search and filtering
- Product reviews and ratings
- Email notifications
- Payment gateway integration
- Order tracking with real-time updates
- Admin analytics dashboard
- Inventory alerts
- User profile editing
- Password reset functionality
- Email verification

---

**Documentation Version**: 1.0  
**Last Updated**: 2024  
**Project**: Buy & Sell Stock Management System  
**Author**: ITE 18 Final Project
