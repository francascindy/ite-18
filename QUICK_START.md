# Quick Start Guide - New Laptop Setup

## ⚡ Fast Setup (5 Minutes)

### 1. Prerequisites Check
```bash
node --version    # Should show v16 or higher
npm --version     # Should show version number
mysql --version   # Should show MySQL version
```

### 2. Backend Setup (Terminal 1)
```bash
cd backend
# Delete node_modules if it exists (from zip file)
# Then install fresh
npm install
```

Create `backend/.env`:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=buyandsell2
DB_PORT=3306
PORT=5000
NODE_ENV=development
JWT_SECRET=my-secret-key-12345
```

Setup database:
```bash
node run-schema.js
node update-order-status-enum.js
node add-100-products.js
```

### 3. Frontend Setup (Terminal 2)
```bash
cd frontend
# Delete node_modules if it exists (from zip file)
# Then install fresh
npm install
```

Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Run Application

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

### 5. Open Browser
Go to: `http://localhost:5173`

**Login:**
- Admin: `admin@gmail.com` / `admin123`
- Customer: `customer@demo.com` / `password123`

---

## 📋 Setup Checklist

Copy this checklist and check off as you go:

```
BACKEND SETUP:
[ ] Node.js installed
[ ] MySQL running
[ ] Navigate to backend folder
[ ] Run: npm install
[ ] Create backend/.env file
[ ] Add database credentials to .env
[ ] Run: node run-schema.js
[ ] Run: node update-order-status-enum.js
[ ] Run: node add-100-products.js
[ ] Run: npm run dev (keep terminal open)

FRONTEND SETUP:
[ ] Navigate to frontend folder (new terminal)
[ ] Run: npm install
[ ] Create frontend/.env file
[ ] Add VITE_API_URL=http://localhost:5000/api
[ ] Run: npm run dev (keep terminal open)

VERIFICATION:
[ ] Backend shows: "Server running on http://localhost:5000"
[ ] Frontend shows: "Local: http://localhost:5173"
[ ] Browser opens application
[ ] Can login as admin
[ ] Can login as customer
[ ] Products are visible
```

---

## 🚨 Common Issues & Quick Fixes

| Issue | Quick Fix |
|-------|-----------|
| "Cannot connect to database" | Check MySQL is running, verify .env password |
| "Port 5000 in use" | Change PORT in backend/.env to 5001, update frontend/.env |
| "Module not found" | Delete node_modules, run `npm install` again |
| "Products not showing" | Run `node add-100-products.js` in backend folder |
| "CORS error" | Check backend is running, verify API URL in frontend/.env |

---

## 📁 Important Files to Create

### backend/.env
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_PASSWORD_HERE
DB_NAME=buyandsell2
DB_PORT=3306
PORT=5000
NODE_ENV=development
JWT_SECRET=any-random-string-here
```

### frontend/.env
```
VITE_API_URL=http://localhost:5000/api
```

---

## 🎯 What Each Script Does

- `run-schema.js` - Creates all database tables
- `update-order-status-enum.js` - Updates order status options
- `add-100-products.js` - Adds 100 sample products
- `npm run dev` - Starts development server with auto-reload

---

**Need more details?** See `SETUP_GUIDE.md` for comprehensive instructions.

