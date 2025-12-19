# Setup Verification Checklist

Use this checklist to verify your setup is working correctly.

## ✅ Pre-Setup Verification

- [ ] Node.js installed (run `node --version` - should show v16+)
- [ ] npm installed (run `npm --version`)
- [ ] MySQL/MariaDB installed and running
- [ ] Project folder extracted from zip
- [ ] Two terminal windows ready (one for backend, one for frontend)

## ✅ Backend Verification

### Step 1: Environment File
- [ ] `backend/.env` file created
- [ ] Contains `DB_HOST=localhost`
- [ ] Contains `DB_USER=root` (or your MySQL username)
- [ ] Contains `DB_PASSWORD=your_actual_password`
- [ ] Contains `DB_NAME=buyandsell2`
- [ ] Contains `PORT=5000`
- [ ] Contains `JWT_SECRET=some-random-string`

### Step 2: Dependencies
- [ ] Navigated to `backend` folder
- [ ] Ran `npm install`
- [ ] No errors during installation
- [ ] `node_modules` folder created

### Step 3: Database Setup
- [ ] Ran `node run-schema.js`
- [ ] Output shows: "✅ All tables created successfully!"
- [ ] Output shows tables: cart_items, order_items, orders, products, users
- [ ] Ran `node update-order-status-enum.js`
- [ ] Output shows: "✅ Orders table status ENUM updated successfully!"
- [ ] Ran `node add-100-products.js`
- [ ] Output shows: "✅ Inserted X new products"
- [ ] Output shows products by category

### Step 4: Server Start
- [ ] Ran `npm run dev` (or `npm start`)
- [ ] Output shows: "🚀 Server running on http://localhost:5000"
- [ ] Output shows: "📊 Database: buyandsell2"
- [ ] No error messages
- [ ] Server stays running (don't close terminal)

## ✅ Frontend Verification

### Step 1: Environment File
- [ ] `frontend/.env` file created
- [ ] Contains `VITE_API_URL=http://localhost:5000/api`

### Step 2: Dependencies
- [ ] Navigated to `frontend` folder (in NEW terminal)
- [ ] Ran `npm install`
- [ ] No errors during installation
- [ ] `node_modules` folder created

### Step 3: Server Start
- [ ] Ran `npm run dev`
- [ ] Output shows: "Local: http://localhost:5173"
- [ ] No error messages
- [ ] Server stays running (don't close terminal)

## ✅ Application Verification

### Browser Test
- [ ] Opened browser to `http://localhost:5173`
- [ ] Home page loads (no blank page)
- [ ] No console errors (press F12, check Console tab)
- [ ] Navigation menu visible

### Login Test
- [ ] Click "Login" or navigate to `/login`
- [ ] Login form appears
- [ ] Try admin login:
  - Email: `admin@gmail.com`
  - Password: `admin123`
- [ ] Successfully logged in
- [ ] Redirected to `/admin/dashboard`
- [ ] Admin dashboard shows products

### Customer Test
- [ ] Logout (if logged in as admin)
- [ ] Login as customer:
  - Email: `customer@demo.com`
  - Password: `password123`
- [ ] Successfully logged in
- [ ] Redirected to `/customer/dashboard`
- [ ] Customer dashboard shows products
- [ ] Products are visible (not empty)

### Functionality Test
- [ ] Can browse products
- [ ] Can add product to cart
- [ ] Cart shows items
- [ ] Can proceed to checkout
- [ ] Can place order
- [ ] Order appears in "My Orders"

## 🚨 Common Issues & Solutions

### Backend Issues

**"Cannot connect to database"**
- ✅ Check MySQL service is running
- ✅ Verify `.env` file has correct password
- ✅ Test MySQL connection: `mysql -u root -p`

**"Port 5000 already in use"**
- ✅ Change `PORT=5001` in `backend/.env`
- ✅ Update `VITE_API_URL=http://localhost:5001/api` in `frontend/.env`
- ✅ Restart backend server

**"Module not found"**
- ✅ Delete `node_modules` folder
- ✅ Delete `package-lock.json`
- ✅ Run `npm install` again

### Frontend Issues

**"Cannot connect to API"**
- ✅ Check backend server is running
- ✅ Verify `VITE_API_URL` in `frontend/.env` matches backend port
- ✅ Check browser console for CORS errors

**"Products not showing"**
- ✅ Check backend server is running
- ✅ Verify products were seeded (`node add-100-products.js`)
- ✅ Check browser console for errors
- ✅ Check Network tab (F12) - API calls should return 200 OK

**"Blank page"**
- ✅ Check browser console (F12) for errors
- ✅ Verify frontend server is running
- ✅ Check if `npm run dev` shows any errors

## 📝 Final Checklist

Before considering setup complete:

- [ ] Both servers running (backend + frontend)
- [ ] Can access application in browser
- [ ] Can login as admin
- [ ] Can login as customer
- [ ] Products are visible
- [ ] Can add to cart
- [ ] Can place order
- [ ] No console errors
- [ ] No server errors

## ✅ Setup Complete!

If all items are checked, your setup is complete and working! 🎉

---

**Need Help?**
- Check the Troubleshooting section in `SETUP_GUIDE.md`
- Verify all `.env` files are created correctly
- Ensure MySQL is running
- Check both terminal windows for error messages

