# Buy & Sell System – Reviewer (Backend & Frontend)

Use this as a quick reviewer for your defense. It explains **each main folder**, **how data flows**, **how migrations work**, and **how the frontend and backend connect**.

---

## 1. High-Level System Flow

1. **User opens frontend** at `http://localhost:5172`.
2. Frontend sends HTTP requests to **backend API** at `http://localhost:5000/api`.
3. Backend uses **MySQL** database `buyandsell2` to read/write data.
4. **JWT tokens** are used for authentication (stored in `localStorage` on the frontend).
5. Data shown in dashboards (admin & customer) is **live dynamic data** from the database.

---

## 2. Backend Reviewer (Folder-by-Folder)

### 2.1 `backend/` (Root)
- **Purpose**: Entry point for the API server.
- **Key files**:
  - `server.js` – Starts Express server, connects all routes.
  - `package.json` – Backend dependencies and scripts.
  - `.env` – Database + JWT configuration (not committed).

### 2.2 `backend/server.js`
- **Purpose**: Main Express app configuration.
- **What it does**:
  - Imports dependencies: `express`, `cors`, `dotenv`.
  - Loads `.env` variables (`dotenv.config()`).
  - Sets up middleware:
    - `cors()` – Allows frontend to call the backend.
    - `express.json()` – Parses JSON request bodies.
    - `express.urlencoded()` – Parses URL-encoded bodies.
  - Mounts route modules:
    - `/api/auth` → `routes/auth.js`
    - `/api/products` → `routes/products.js`
    - `/api/orders` → `routes/orders.js`
    - `/api/users` → `routes/users.js`
    - `/api/cart` → `routes/cart.js`
  - Health check route `/api/health` – Quick check if API is running.
  - Global error handler – Catches unhandled errors and returns 500.
  - Starts server on `PORT` (usually 5000).

### 2.3 `backend/config/database.js`
- **Purpose**: Central MySQL connection pool.
- **What it does**:
  - Uses `mysql2/promise` to create a **connection pool**.
  - Reads DB settings from `.env` (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`).
  - Exports `pool` which is reused by all route files to query the database.
- **How data is connected**:
  - Every route file imports this pool and calls `pool.execute(...)` to run SQL queries.

### 2.4 `backend/middleware/auth.js`
- **Purpose**: Authentication & authorization.
- **Main functions**:
  - `authenticateToken`:
    - Reads `Authorization: Bearer <token>` header.
    - Uses `jwt.verify()` with `JWT_SECRET`.
    - If valid: attaches `req.user = { id, email, role }`.
    - If invalid/missing: returns `401` or `403` error.
  - `requireAdmin`:
    - Checks `req.user.role === 'admin'`.
    - If not admin: returns `403`.
- **Where used**:
  - In routes that need authentication, like `/orders`, `/cart`, `/users`, and admin-only endpoints.

### 2.5 `backend/routes/auth.js`
- **Purpose**: User login and registration.
- **Key endpoints**:
  - `POST /api/auth/login`
    - Accepts `email`, `password`.
    - Normalizes email: lowercased and trimmed.
    - Looks up user in `users` table (`LOWER(email)`).
    - Special case: allows hardcoded admin (`admin@gmail.com` / `admin123`) if not found in DB.
    - Uses `bcrypt.compare()` if DB user has a `password_hash`.
    - On success: returns JWT token + user object (id, email, name, role).
  - `POST /api/auth/register`
    - Only registers **customers**.
    - Email validation:
      - Must end with `@gmail.com`.
      - Cannot start with `"admin"` (reserved for admin).
    - Hashes password with `bcrypt`.
    - Inserts into `users` table with role `buyer` (mapped to `customer` on frontend).
    - Returns JWT token + user object.

### 2.6 `backend/routes/products.js`
- **Purpose**: CRUD for products + category endpoints.
- **Key endpoints**:
  - `GET /api/products`
    - Optional query params: `category`, `search`.
    - Uses SQL with `WHERE` conditions based on filters.
    - Returns list of products with `title`, `description`, `price`, `category`, `stock`.
  - `GET /api/products/categories`
    - `SELECT DISTINCT category FROM products`.
    - Used by frontend for category filters and admin category dropdown.
  - `GET /api/products/random?limit=15`
    - Returns random set of products for dashboards.
  - `GET /api/products/:id`
    - Returns single product by ID.
  - `POST /api/products` (Admin)
    - Inserts a new product.
  - `PUT /api/products/:id` (Admin)
    - Updates product fields.
  - `DELETE /api/products/:id` (Admin)
    - Deletes product.

### 2.7 `backend/routes/orders.js`
- **Purpose**: Manage orders and order status.
- **Key concepts**:
  - **Role-based behavior**:
    - Admin: sees **all** orders.
    - Customer: sees only **their own** orders.
  - **Status workflow** with 8 statuses:
    - `pending → shipped → in_transit → on_the_way_to_delivery_hub → arrive_at_delivery_hub → out_for_delivery → completed` + `cancelled`.
- **Key endpoints**:
  - `GET /api/orders`
    - Joins `orders` + `users`.
    - For each order, loads `order_items` joined with `products`.
    - Returns full order with items + customer info.
  - `GET /api/orders/:id`
    - Similar but for a single order.
  - `POST /api/orders`
    - Used when customer checks out.
    - Validates stock for each `product_id`.
    - Inserts into `orders` table.
    - Inserts `order_items` rows.
    - **Decreases `products.stock`** based on ordered quantity.
  - `PUT /api/orders/:id/status` (Admin)
    - Validates status changes:
      - Cannot update if order is `completed` or `cancelled`.
      - Cannot move **backward** in the workflow.
      - `cancelled` allowed from any non-completed status.
    - Updates `orders.status` field.
  - `DELETE /api/orders/:id` (Admin)
    - Deletes order and related order_items (via FK).

### 2.8 `backend/routes/cart.js`
- **Purpose**: Database-backed shopping cart.
- **Table used**: `cart_items`.
- **Key endpoints**:
  - `GET /api/cart`
    - Joins `cart_items` with `products`.
    - Returns each cart item: product info + quantity.
  - `POST /api/cart`
    - Adds new item or increments quantity if already in cart.
    - Checks product exists.
  - `PUT /api/cart/:id`
    - Updates `quantity` for a given `product_id` (for this user).
  - `DELETE /api/cart/:id`
    - Removes single product from cart.
  - `DELETE /api/cart`
    - Clears entire cart for current user.

### 2.9 `backend/routes/users.js`
- **Purpose**: User profile and admin customer list.
- **Key endpoints**:
  - `GET /api/users/me`
    - Returns current user's profile (`id, email, name, role, created_at`).
    - If hardcoded admin (id 0), returns static admin profile.
  - `GET /api/users/customers` (Admin)
    - `SELECT * FROM users WHERE role = 'buyer'`.
    - Maps backend role `buyer` to frontend role `customer`.
    - Used in Admin Buyer List page.

### 2.10 `backend/migrations/`
- **Purpose**: Evolve the database schema safely over time.
- **Main migration files** (simplified):
  - `001-initial-schema.js`
    - Creates base tables: `users`, `products`, `orders`, `order_items` (depending on your initial design).
  - `002-update-order-status-enum.js`
    - Alters `orders.status` column to include all 8 statuses.
  - `003-create-cart-items-table.js`
    - Creates `cart_items` table (id, user_id, product_id, quantity, timestamps, FKs).
  - `004-update-cart-items-table.js`
    - Safely adds missing columns/constraints to `cart_items` if table already existed.
  - `005-update-admin-account.js`
    - Ensures admin user exists with email `admin@gmail.com` and password `admin123` (hashed).
  - `006-add-sample-products.js`
    - Legacy seed for some products (first version). Kept for history; **you normally do NOT re-run this on an existing database**.
- **How migrations work**:
  - Each migration connects to MySQL, checks an internal `migrations` table, and runs only if not already executed.
  - This avoids running the same schema changes twice.

### 2.11 `backend/database/schema.sql`
- **Purpose**: Complete SQL schema for creating all tables from scratch.
- **Usage**: Used by `run-schema.js` to create tables on a fresh database.
- **Note**: Contains `CREATE TABLE` statements for `users`, `products`, `orders`, `order_items`, `cart_items`.

### 2.12 `backend/run-schema.js`  ***NEW: Setup script for fresh database***
- **Purpose**: Creates all database tables from `schema.sql` on a fresh database.
- **Why needed**: Migrations (`001-initial-schema.js`, etc.) only check existing tables; they don't create them on a fresh DB.
- **What it does**:
  - Connects to MySQL
  - Creates database if it doesn't exist (from `.env` `DB_NAME`, default: `buyandsell2`)
  - Reads `database/schema.sql`
  - Executes all `CREATE TABLE` statements
  - Shows which tables were created
- **Usage**: Run this first when setting up on a new laptop:
  ```bash
  cd backend
  node run-schema.js
  ```
- **Alternative**: Use MySQL command line: `mysql -u root -p buyandsell2 < database\schema.sql`

---

## 3. Frontend Reviewer (Folder-by-Folder)

### 3.1 `frontend/` (Root)
- **Purpose**: React + Vite frontend project.
- **Key files**:
  - `package.json` – Frontend dependencies and scripts.
  - `vite.config.js` – Vite configuration.
  - `index.html` – Root HTML template.

### 3.2 `frontend/src/main.jsx`
- **Purpose**: React entry point.
- **What it does**:
  - Imports `App` and global CSS.
  - Renders `<App />` inside `<StrictMode>` into `#root`.

### 3.3 `frontend/src/App.jsx`
- **Purpose**: Defines all routes and wraps app with providers.
- **What it does**:
  - Wraps app in:
    - `<AuthProvider>` – Authentication context.
    - `<OrdersProvider>` – Orders context.
    - `<CartProvider>` – Cart context.
  - Uses `BrowserRouter`, `Routes`, `Route`.
  - Defines routes for:
    - Public: `/` (Home), `/login`.
    - Admin: `/admin/...` (Dashboard, Orders, History, Stock, Buyers, Settings).
    - Customer: `/customer/...` (Dashboard, Products, Cart, Checkout, Orders, History, Settings).
  - Protects routes using `<ProtectedRoute requiredRole="admin|customer">`.

### 3.4 `frontend/src/context/AuthContext.jsx`
- **Purpose**: Manages logged-in user state.
- **Key points**:
  - Stores `user` in React state + `localStorage`.
  - `login(userData, token)` – Saves user + token.
  - `logout()` – Clears user and `localStorage`.
  - Helpers: `isAdmin()`, `isCustomer()`, `isAuthenticated`.
  - Used across app to show correct menus and protect routes.

### 3.5 `frontend/src/context/CartContext.jsx`
- **Purpose**: Manages cart state using **database-backed** cart.
- **How it works**:
  - On login: loads cart from `/api/cart` via `cartAPI.getAll()`.
  - `addToCart(product, quantity)` → calls `POST /api/cart` then reloads cart.
  - `updateQuantity(productId, quantity)` → `PUT /api/cart/:id`.
  - `removeFromCart(productId)` → `DELETE /api/cart/:id`.
  - `clearCart()` → `DELETE /api/cart`.
  - Provides helpers: `getTotalItems()`, `getTotalPrice()` for UI.

### 3.6 `frontend/src/context/OrdersContext.jsx`
- **Purpose**: (If used) Central place to manage orders (older version). Newer pages fetch directly from API.

### 3.7 `frontend/src/services/api.js`
- **Purpose**: Central API helper.
- **How it works**:
  - `API_BASE_URL` from `VITE_API_URL` or defaults to `http://localhost:5000/api`.
  - `getAuthToken()` – Reads JWT token from `localStorage` user object.
  - `apiRequest(endpoint, options)` – Generic fetch wrapper:
    - Adds `Authorization: Bearer <token>` header if token exists.
    - Parses JSON and throws errors when `response.ok` is false.
  - Exports grouped API objects:
    - `authAPI` – `login`, `register`.
    - `productsAPI` – `getAll`, `getRandom`, `getCategories`, `getById`, `create`, `update`, `delete`.
    - `ordersAPI` – `getAll`, `getById`, `create`, `updateStatus`, `delete`.
    - `cartAPI` – `getAll`, `addItem`, `updateQuantity`, `removeItem`, `clearCart`.
    - `usersAPI` – `getProfile`, `getCustomers`.

### 3.8 `frontend/src/components/Navbar.jsx`
- **Purpose**: Top navigation bar.
- **What it shows**:
  - Logo linking to dashboard (depending on role).
  - For **customers**: Dashboard, Products, Cart (with badge), My Orders, Order History, Settings.
  - For **admins**: Dashboard, Orders, Order History, Product Stock, Buyer List, Settings.
  - Shows logged-in user's name and role.
  - Logout button (clears AuthContext and redirects to login).
  - Responsive mobile menu.

### 3.9 `frontend/src/components/ProductCard.jsx`
- **Purpose**: Displays a single product card.
- **What it does**:
  - Shows product `name`, `price`, `category`, `description`, `stock`.
  - Has "Add to Cart" button using `CartContext.addToCart()`.
  - Triggers success modal when added.

### 3.10 `frontend/src/components/ProtectedRoute.jsx`
- **Purpose**: Protects routes based on authentication and role.
- **How it works**:
  - Checks `AuthContext.isAuthenticated`.
  - If not logged in → redirects to `/login`.
  - If logged in but role mismatch → redirects to correct dashboard.

### 3.11 `frontend/src/components/LoadingScreen.jsx`
- **Purpose**: Full-page loading overlay.
- **Used when**:
  - Fetching products, orders, etc.

### 3.12 `frontend/src/components/MessageModal.jsx`
- **Purpose**: Success/Error modal.
- **Used for**:
  - Showing feedback after actions (add to cart, place order, errors).
  - Auto-closes after a few seconds.

### 3.13 `frontend/src/components/ConfirmModal.jsx`
- **Purpose**: Yes/No confirmation dialog.
- **Used for**:
  - Delete product.
  - Delete order.
  - Other dangerous actions.

### 3.14 `frontend/src/pages/Home.jsx`
- **Purpose**: Landing page for all visitors.
- **What it does**:
  - Shows hero section (welcome text + CTA to login).
  - Shows feature highlights (shipping, security, returns, support).
  - Calls `productsAPI.getRandom(6)` to show featured products.

### 3.15 Admin Pages (Quick Overview)

1. **AdminDashboard.jsx**
   - Shows product stats and table with pagination.
   - Allows add/edit/delete products.
   - Loads products from `productsAPI.getAll()`.

2. **AdminOrders.jsx**
   - Shows **active** orders (excluding completed/cancelled).
   - Allows admin to update order status using dropdown.
   - Uses full status workflow and prevents backward moves.

3. **AdminOrderHistory.jsx**
   - Shows only completed/cancelled orders.
   - Auto-refreshes every few seconds.
   - Has pagination and summary stats.

4. **AdminProductStock.jsx**
   - Shows all products with stock status (Available, Low Stock, Out of Stock).
   - Low stock threshold = 10.

5. **AdminBuyerList.jsx**
   - Lists registered customers from `usersAPI.getCustomers()`.
   - Pagination (10 per page).
   - Auto-refresh to show new registrations.

6. **AdminSettings.jsx**
   - Shows admin account info (name, email, role, created_at).
   - Uses `usersAPI.getProfile()`.

### 3.16 Customer Pages (Quick Overview)

1. **CustomerDashboard.jsx**
   - Shows featured products from `productsAPI.getRandom(15)`.
   - Shows basic stats and quick links.

2. **CustomerProducts.jsx**
   - Loads categories from `productsAPI.getCategories()`.
   - Loads products from `productsAPI.getAll(category, search)`.
   - Has search input with **Filter** and **Clear** buttons (not auto-search).
   - Uses pagination (9 products per page).

3. **ProductDetail.jsx**
   - Shows single product details.
   - Lets customer add to cart.

4. **CustomerCart.jsx**
   - Shows items from `CartContext.cartItems` (database-backed).
   - Can change quantity, remove items, clear cart.
   - Opens checkout modal / link to checkout page.

5. **CustomerCheckout.jsx**
   - Shows order summary from cart.
   - Collects shipping address.
   - Calls `ordersAPI.create()` to place order.

6. **CustomerOrders.jsx**
   - Shows active orders (not completed/cancelled).
   - Uses status badges and mapping.

7. **CustomerOrderHistory.jsx**
   - Shows completed/cancelled orders from API.

8. **CustomerSettings.jsx**
   - Shows customer profile info via `usersAPI.getProfile()`.

---

## 4. How Data is Migrated and Seeded

### 4.1 Database Setup Process  ***UPDATED: New setup method***
- **For Fresh Database** (new laptop):
  1. Create database: `CREATE DATABASE buyandsell2;`
  2. Set `.env` file with `DB_NAME=buyandsell2`
  3. **Run `run-schema.js`** to create all tables:
     ```bash
     node run-schema.js
     ```
     - This reads `database/schema.sql` and creates all tables
     - Alternative: `mysql -u root -p buyandsell2 < database\schema.sql`
  4. Seed products: `node add-100-products.js`
  5. Start backend: `npm run dev`

- **Why `run-schema.js` is needed**:
  - Migrations (`001-initial-schema.js`, etc.) only **check** existing tables
  - They don't create tables on a fresh database
  - `run-schema.js` creates all tables from scratch using `schema.sql`

### 4.2 Migrations
- **Goal**: Create/alter tables **incrementally** without losing data (after initial setup).
- **Process**:
  1. Each migration script connects to MySQL using `mysql2/promise`.
  2. Checks `migrations` table to see if it already ran.
  3. If not run: executes SQL (`CREATE TABLE`, `ALTER TABLE`, etc.).
  4. Inserts a record into `migrations` table to mark as executed.
- **Note**: Migrations are for updates after initial setup. For fresh DB, use `run-schema.js` first.

### 4.3 Important Tables Created/Updated
- `users` – Stores admin & customers.
- `products` – Stores all product info.
- `orders` – High-level order info.
- `order_items` – Each product in each order.
- `cart_items` – Items in each user's cart.

### 4.4 Seed Data (Initial Data)

1. **Admin Account** (`005-update-admin-account.js`)
   - Ensures there is an admin user:
     - Email: `admin@gmail.com`
     - Password: `admin123` (hashed with bcrypt)
     - Role: `admin`

2. **Sample Products (Old/Legacy)** – `006-add-sample-products.js`
   - Older migration that inserted some initial products.
   - Already marked as executed in your current DB; you normally **do not** run this again.

3. **100 Products Seed (Current)** – `add-100-products.js`  ***IMPORTANT for new laptop setup***
   - Standalone script stored in `backend/add-100-products.js`.
   - Inserts **100 products total**: 10 categories × 10 products each.
   - Categories: **Bed, Cabinet, Chair, Decor, Lamp, Mirror, Rug, Shelf, Sofa, Table**.
   - It first checks by `title` and **skips** products that already exist (safe to run more than once).
   - **How to use on a NEW laptop with an empty `buyandsell2` DB:**
     - Step 1: Create DB: `CREATE DATABASE buyandsell2;`
     - Step 2: Set backend `.env` to point to `buyandsell2`.
     - Step 3: Create tables: `node run-schema.js` (or use MySQL: `mysql -u root -p buyandsell2 < database\schema.sql`)
     - Step 4: Seed products: `node add-100-products.js`
     - This will seed the 100 products so they appear on both admin and customer sides.

### 4.5 How Frontend Uses the Data
- **Products**:
  - Frontend calls `/api/products` and `/api/products/categories`.
  - Data is displayed on customer and admin dashboards.

- **Cart**:
  - When user adds to cart, frontend calls `/api/cart`.
  - `cart_items` table stores the cart for each user.

- **Orders**:
  - When placing order, frontend calls `/api/orders`.
  - `orders` and `order_items` tables store the order.
  - Updating status uses `/api/orders/:id/status`.

- **Users**:
  - Registration writes to `users` table.
  - Admin buyer list reads from `users` table (role `buyer`).

---

## 5. Short Defense Talking Points

- **Architecture**: "Our system is a full-stack app with React frontend, Express backend, and MySQL database. The frontend communicates with the backend via REST API using JWT authentication."
- **Authentication**: "We use JWT tokens stored in localStorage. Every protected endpoint checks the token and the user's role via middleware."
- **Database-Backed Cart**: "Instead of localStorage, we store cart items in a `cart_items` table, so carts persist across sessions and devices."
- **Order Workflow**: "Orders follow a strictly forward-only status workflow with 8 stages, enforced by backend validation. Completed and cancelled orders cannot be changed."
- **Stock Management**: "Every time an order is placed, the backend decrements the product stock. Admin can view stock levels and low-stock products in a dedicated dashboard."
- **Modules**: "Our three main modules are Authentication, Product Management, and Order Management, plus Cart Management and Buyer Management as additional modules."
- **Documentation**: "We prepared README files, API documentation, and a system documentation file that describe architecture, endpoints, technologies, and setup steps."
