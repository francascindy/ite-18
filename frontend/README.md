# Buy & Sell - Full-Stack Stock Management System

## Project Overview
Buy & Sell is a complete full-stack e-commerce stock management system built with React (frontend), Node.js/Express (backend), and MySQL (database). The application demonstrates modern development practices, clean architecture, and full integration between frontend, backend, and database systems.

## Technologies Used

### Frontend
- **React 19.2.0** - Modern UI library
- **Vite 7.2.4** - Build tool
- **React Router DOM 7.10.1** - Client-side routing
- **CSS3** - Styling with responsive design

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL2** - Database driver
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variables

### Database
- **MySQL** - Relational database management system

## Project Structure

```
ITE 18 Cindy/
├── backend/                 # Node.js/Express backend
│   ├── config/
│   │   └── database.js      # Database connection
│   ├── database/
│   │   └── schema.sql       # Database schema
│   ├── middleware/
│   │   └── auth.js          # Authentication middleware
│   ├── migrations/          # Database migration scripts
│   ├── routes/
│   │   ├── auth.js          # Authentication routes
│   │   ├── products.js      # Product CRUD routes
│   │   ├── orders.js        # Order management routes
│   │   ├── cart.js          # Cart management routes
│   │   └── users.js         # User management routes
│   ├── server.js           # Express server
│   ├── package.json
│   └── README.md
├── frontend/                # React frontend
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── context/         # React Context providers
│   │   ├── pages/           # Page components
│   │   ├── services/        # API service layer
│   │   └── ...
│   ├── package.json
│   └── README.md
└── ...
```

## Core Features

### 1. User Authentication Module
- User login with JWT tokens (case-insensitive email)
- Customer registration with email validation
- Role-based access control (Admin/Customer)
- Protected routes
- Session management
- Settings dashboard for account information

**Email Validation Rules:**
- Must end with `@gmail.com`
- Cannot start with "admin" (case-insensitive)
- Real-time validation feedback

### 2. Product Management Module (CRUD)
- **Create**: Add new products (Admin)
- **Read**: Browse and view products (All users)
- **Update**: Edit product details (Admin)
- **Delete**: Remove products (Admin)
- **Categories**: 10 product categories (Sofa, Chair, Table, Bed, Cabinet, Lamp, Shelf, Mirror, Rug, Decor)
- Dynamic category loading from database
- Category filtering
- Search functionality with Filter/Clear buttons
- Stock management
- Pagination (15 items per page on admin dashboard)

### 3. Order Management Module
- Create orders from cart (Customer)
- View order history (Customer)
- Manage orders (Admin)
- Update order status with workflow (Admin)
- Order status tracking with 8 statuses
- Forward-only status progression
- Order history dashboard (completed/cancelled orders)
- Real-time order updates

**Order Statuses:**
- `pending` → `shipped` → `in_transit` → `on_the_way_to_delivery_hub` → `arrive_at_delivery_hub` → `out_for_delivery` → `completed`
- `cancelled` (can be set from any status except completed)

### 4. Shopping Cart Module
- **Database-Backed**: Cart items stored in MySQL database
- Add/remove items
- Update quantities
- Persistent cart across sessions
- Real-time totals
- Cart synchronization across devices

### 5. Admin Dashboards
- **Product Dashboard**: Manage products with pagination
- **Orders Dashboard**: Manage active orders and update status
- **Order History**: View completed/cancelled orders
- **Product Stock**: Monitor stock levels (Available/Low Stock/Out of Stock)
- **Buyer List**: View all registered customers with pagination
- **Settings**: View account information

### 6. Customer Dashboards
- **Dashboard**: Browse featured products
- **Products**: Browse all products with category filters and search
- **Cart**: View and manage cart items
- **Orders**: Track active orders
- **Order History**: View completed/cancelled orders
- **Settings**: View account information

## Setup Instructions

### Prerequisites
- **Node.js** (v18 or higher)
- **MySQL** (v8.0 or higher)
- **npm** or **yarn**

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
   - Make sure MySQL is running
   - Create database: `CREATE DATABASE buyandsell2;`
   - Database migrations will create tables automatically
   - Migrations are tracked in `migrations/` folder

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

5. **Start Backend Server**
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
   Frontend will run on `http://localhost:5172` (configured port)

## Default Accounts

**Admin Account:**
- Email: `admin@gmail.com` (case-insensitive)
- Password: `admin123`
- Access: Full system access, product management, order management, buyer management

**Customer Registration:**
- Customers can register new accounts
- Email must end with `@gmail.com`
- Email cannot start with "admin"
- Password strength validation

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Customer registration

### Products
- `GET /api/products` - Get all products (with optional filters)
- `GET /api/products/categories` - Get all categories
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

### Orders
- `GET /api/orders` - Get orders (user's orders for customers, all for admins)
- `GET /api/orders/:id` - Get single order
- `POST /api/orders` - Create order (Customer)
- `PUT /api/orders/:id/status` - Update order status (Admin)
- `DELETE /api/orders/:id` - Delete order (Admin)

### Cart
- `GET /api/cart` - Get user's cart items
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:id` - Update cart item quantity
- `DELETE /api/cart/:id` - Remove item from cart
- `DELETE /api/cart` - Clear cart

### Users
- `GET /api/users/me` - Get current user profile
- `GET /api/users/customers` - Get all customers (Admin)

For complete API documentation, see `backend/README.md`

## System Architecture

```
┌─────────────┐
│   React     │  Frontend (Port 5172)
│  Frontend   │
└──────┬──────┘
       │ HTTP Requests
       │ (REST API)
┌──────▼──────┐
│   Express   │  Backend API (Port 5000)
│   Server    │
└──────┬──────┘
       │ SQL Queries
       │
┌──────▼──────┐
│    MySQL    │  Database (buyandsell2)
│  Database   │
└─────────────┘
```

## Database Schema

### Tables
1. **users** - User accounts and authentication
2. **products** - Product catalog (175+ products across 10 categories)
3. **orders** - Customer orders
4. **order_items** - Order line items
5. **cart_items** - User shopping cart items

See `backend/database/schema.sql` for complete schema definition.

## Features Implemented

### ✅ Full-Stack Integration
- Frontend communicates with backend via REST API
- Backend connects to MySQL database
- Real-time data synchronization
- Database-backed cart (persistent across sessions)

### ✅ User Authentication
- JWT-based authentication
- Role-based access control (Admin/Customer)
- Secure password hashing
- Case-insensitive email login
- Email validation for registration

### ✅ CRUD Operations
- Complete CRUD for products
- Complete CRUD for orders
- Complete CRUD for cart items
- API endpoints for all operations

### ✅ User Experience
- Loading screens for async operations
- Success/error modals with auto-close
- Confirmation modals for delete operations
- Responsive design (mobile, tablet, desktop)
- User-friendly interface
- Search with Filter/Clear buttons
- Pagination on admin dashboards
- Back buttons on all pages (except dashboards)

### ✅ Admin Features
- Product management with pagination
- Order management with status workflow
- Order history dashboard
- Product stock dashboard
- Buyer list dashboard
- Settings dashboard

### ✅ Customer Features
- Product browsing with filters
- Search functionality
- Shopping cart management
- Order tracking
- Order history
- Settings dashboard

### ✅ Error Handling
- API error handling
- Form validation
- User-friendly error messages
- Email validation feedback

## Project Requirements Met

✅ **Full-Stack Application**
- Frontend: React
- Backend: Node.js (Express)
- Database: MySQL

✅ **At Least 3 Core Modules**
1. User Authentication
2. Product Management (CRUD)
3. Order Management
4. Cart Management
5. User Management

✅ **API Endpoints**
- Complete REST API with CRUD operations
- Documented endpoints
- Role-based access control

✅ **Live Dynamic Data**
- All data retrieved from backend/database
- Real-time updates
- Database-backed cart

✅ **System Documentation**
- API Endpoints List and Descriptions (backend/README.md)
- Technologies Used (this README)
- Database Schema (schema.sql)
- System Architecture (this README)

## Development Scripts

### Backend
```bash
cd backend
npm run dev    # Development with auto-reload
npm start      # Production
```

### Frontend
```bash
cd frontend
npm run dev    # Development server (Port 5172)
npm run build  # Production build
npm run preview # Preview production build
```

## Responsive Design

The application is fully responsive with breakpoints:
- **Mobile**: 320px+
- **Tablet**: 768px+
- **Desktop**: 1024px+

## Security Features

- Password hashing with bcryptjs
- JWT token authentication
- SQL injection prevention (parameterized queries)
- CORS configuration
- Input validation
- Role-based access control
- Email validation rules

## Key Features Highlights

- **Database-Backed Cart**: Cart items persist in MySQL, accessible across devices
- **10 Product Categories**: Sofa, Chair, Table, Bed, Cabinet, Lamp, Shelf, Mirror, Rug, Decor
- **Order Status Workflow**: 8 statuses with forward-only progression
- **Email Validation**: Registration requires @gmail.com and cannot start with "admin"
- **Case-Insensitive Login**: Email matching works regardless of case
- **Pagination**: Admin dashboards support pagination (products: 15/page, buyers: 10/page)
- **Settings Dashboard**: View account information for both admin and customer
- **Search Functionality**: Filter/Clear buttons for better UX
- **Dynamic Categories**: Categories loaded from database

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

## License
This project is created for educational purposes as part of a Final Project assignment.

## Author
Created as part of the Final Project requirements for ITE 18.
---

**Note**: Make sure both backend and frontend servers are running for the full application to work properly.

**Backend**: `http://localhost:5000`  
**Frontend**: `http://localhost:5172`

