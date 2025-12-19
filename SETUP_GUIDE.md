# Buy & Sell System - Complete Setup Guide

This guide will help you set up the entire system on a new laptop from scratch.

## Prerequisites

Before starting, ensure you have the following installed:

1. **Node.js** (v16 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: Open terminal/command prompt and run:
     ```bash
     node --version
     npm --version
     ```

2. **MySQL Server** (MariaDB works too)
   - Download from: https://dev.mysql.com/downloads/mysql/
   - Or use XAMPP/WAMP which includes MySQL
   - Make sure MySQL service is running

3. **Git** (optional, for version control)
   - Download from: https://git-scm.com/

---

## Step-by-Step Setup Instructions

### Step 1: Extract and Navigate to Project

1. Extract the zip file to your desired location (e.g., `C:\Projects\ITE 18 Cindy`)
2. Open terminal/command prompt (PowerShell or CMD)
3. Navigate to the project folder:
   ```bash
   cd "C:\Projects\ITE 18 Cindy"
   ```

---

### Step 2: Database Setup

#### 2.1 Start MySQL Service
- Make sure MySQL/MariaDB service is running
- On Windows: Check Services app or use XAMPP/WAMP control panel

#### 2.2 Create Database User (if needed)
- Open MySQL command line or MySQL Workbench
- Or use phpMyAdmin if using XAMPP/WAMP
- Create a user with privileges (or use root):
  ```sql
  CREATE USER 'root'@'localhost' IDENTIFIED BY 'your_password';
  GRANT ALL PRIVILEGES ON *.* TO 'root'@'localhost';
  FLUSH PRIVILEGES;
  ```
  (Skip this if you're using root user)

#### 2.3 Configure Database Connection
1. Navigate to backend folder:
   ```bash
   cd backend
   ```

2. Create `.env` file in the `backend` folder:
   ```bash
   # Windows PowerShell
   New-Item .env
   
   # Or create manually using a text editor
   ```

3. Open `.env` file and add:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=buyandsell2
   DB_PORT=3306

   PORT=5000
   NODE_ENV=development

   JWT_SECRET=your-secret-key-change-this-in-production-use-random-string
   ```
   
   **Important:** Replace `your_mysql_password` with your actual MySQL root password
   **Important:** Replace `your-secret-key-change-this-in-production-use-random-string` with a random string (e.g., `my-super-secret-jwt-key-12345`)

#### 2.4 Create Database Tables
1. Still in the `backend` folder, run:
   ```bash
   node run-schema.js
   ```
   
   Expected output:
   ```
   📦 Setting up database: buyandsell2
   ✅ Database 'buyandsell2' ready
   📝 Creating tables from schema.sql...
   ✅ All tables created successfully!
   📊 Created tables:
      - cart_items
      - order_items
      - orders
      - products
      - users
   ✅ Schema setup completed!
   ```

2. Update order status ENUM (if needed):
   ```bash
   node update-order-status-enum.js
   ```

#### 2.5 Seed Products
1. Add sample products to the database:
   ```bash
   node add-100-products.js
   ```
   
   Expected output:
   ```
   ✅ Connected to database
   ✅ Inserted 97 new products
   ⚠️  Skipped 3 existing products
   📊 Products by category:
     Bed: 22 products
     Cabinet: 10 products
     ...
   ```

---

### Step 3: Backend Setup

1. Navigate to backend folder (if not already there):
   ```bash
   cd backend
   ```

2. **IMPORTANT:** If `node_modules` folder exists, delete it first:
   ```bash
   # Windows PowerShell
   Remove-Item -Recurse -Force node_modules
   
   # Or manually delete the node_modules folder
   ```
   This ensures fresh installation with correct versions.

3. Install backend dependencies:
   ```bash
   npm install
   ```
   
   This will install:
   - express
   - mysql2
   - dotenv
   - cors
   - bcryptjs
   - jsonwebtoken
   - nodemon (dev dependency)

3. Verify backend setup:
   ```bash
   npm start
   ```
   
   Expected output:
   ```
   🚀 Server running on http://localhost:5000
   📊 Database: buyandsell2
   ```
   
   **Press Ctrl+C to stop the server** (we'll start it properly later)

---

### Step 4: Frontend Setup

1. Open a **NEW terminal/command prompt** window
2. Navigate to frontend folder:
   ```bash
   cd "C:\Projects\ITE 18 Cindy\frontend"
   ```

3. **IMPORTANT:** If `node_modules` folder exists, delete it first:
   ```bash
   # Windows PowerShell
   Remove-Item -Recurse -Force node_modules
   
   # Or manually delete the node_modules folder
   ```
   This ensures fresh installation with correct versions.

4. Install frontend dependencies:
   ```bash
   npm install
   ```
   
   This will install React and all frontend dependencies.

4. Create `.env` file in the `frontend` folder:
   ```bash
   # Windows PowerShell
   New-Item .env
   
   # Or create manually
   ```

5. Open `.env` file and add:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
   
   This tells the frontend where to find the backend API.

---

### Step 5: Run the Application

You need **TWO terminal windows** running simultaneously:

#### Terminal 1: Backend Server
1. Navigate to backend:
   ```bash
   cd "C:\Projects\ITE 18 Cindy\backend"
   ```

2. Start backend server:
   ```bash
   npm run dev
   ```
   
   (Or use `npm start` for production mode)
   
   Keep this terminal open - you should see:
   ```
   🚀 Server running on http://localhost:5000
   📊 Database: buyandsell2
   ```

#### Terminal 2: Frontend Server
1. Navigate to frontend:
   ```bash
   cd "C:\Projects\ITE 18 Cindy\frontend"
   ```

2. Start frontend development server:
   ```bash
   npm run dev
   ```
   
   You should see output like:
   ```
   VITE v5.x.x  ready in xxx ms
   ➜  Local:   http://localhost:5173/
   ➜  Network: use --host to expose
   ```

---

### Step 6: Access the Application

1. Open your web browser
2. Navigate to: `http://localhost:5173` (or the URL shown in Terminal 2)
3. You should see the home page

---

## Default Login Credentials

### Admin Account
- **Email:** `admin@gmail.com`
- **Password:** `admin123`

### Customer Account (Demo)
- **Email:** `customer@demo.com`
- **Password:** `password123`

### Register New Customer
- Go to Login page
- Click "Create Account" or toggle to register mode
- Email must end with `@gmail.com`
- Email cannot start with "admin" (case-insensitive)

---

## Troubleshooting

### Issue: "Cannot connect to database"
**Solution:**
- Check MySQL service is running
- Verify `.env` file has correct database credentials
- Test connection: `mysql -u root -p` (enter password)

### Issue: "Port 5000 already in use"
**Solution:**
- Change `PORT=5000` to another port (e.g., `PORT=5001`) in `backend/.env`
- Update `VITE_API_URL` in `frontend/.env` to match

### Issue: "Module not found" errors
**Solution:**
- Delete `node_modules` folder
- Delete `package-lock.json` (if exists)
- Run `npm install` again
- **Note:** If you received a zip file with `node_modules` included, always delete it and reinstall fresh

### Issue: "Products not showing"
**Solution:**
- Make sure you ran `node add-100-products.js`
- Check backend server is running
- Check browser console for errors (F12)

### Issue: "CORS errors"
**Solution:**
- Make sure backend server is running on port 5000
- Verify `VITE_API_URL` in frontend `.env` matches backend URL

---

## Quick Setup Checklist

- [ ] Node.js installed
- [ ] MySQL installed and running
- [ ] Backend `.env` file created with database credentials
- [ ] Frontend `.env` file created with API URL
- [ ] Backend dependencies installed (`npm install` in backend folder)
- [ ] Frontend dependencies installed (`npm install` in frontend folder)
- [ ] Database created (`node run-schema.js`)
- [ ] Products seeded (`node add-100-products.js`)
- [ ] Backend server running (`npm run dev` in backend)
- [ ] Frontend server running (`npm run dev` in frontend)
- [ ] Application accessible at `http://localhost:5173`

---

## File Structure Reference

```
ITE 18 Cindy/
├── backend/
│   ├── .env                    # Database configuration (CREATE THIS)
│   ├── package.json
│   ├── server.js
│   ├── run-schema.js           # Run this first
│   ├── update-order-status-enum.js
│   ├── add-100-products.js     # Run this after schema
│   ├── routes/
│   ├── database/
│   │   └── schema.sql
│   └── ...
├── frontend/
│   ├── .env                    # API URL (CREATE THIS)
│   ├── package.json
│   ├── src/
│   └── ...
└── SETUP_GUIDE.md             # This file
```

---

## Production Deployment Notes

For production deployment:

1. **Backend:**
   - Set `NODE_ENV=production` in `.env`
   - Use a strong `JWT_SECRET`
   - Use `npm start` instead of `npm run dev`

2. **Frontend:**
   - Build for production: `npm run build`
   - Serve the `dist` folder using a web server (nginx, Apache, etc.)

3. **Database:**
   - Use a production database (not localhost)
   - Set up proper database backups
   - Use strong database passwords

---

## Support

If you encounter issues:
1. Check the Troubleshooting section above
2. Verify all prerequisites are installed
3. Check terminal/console for error messages
4. Ensure both backend and frontend servers are running
5. Verify database connection in backend `.env` file

---

**Last Updated:** Based on current system configuration
**System Status:** Fully functional ✅

