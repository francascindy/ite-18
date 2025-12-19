import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { OrdersProvider } from './context/OrdersContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import AdminOrders from './pages/AdminOrders';
import AdminProductStock from './pages/AdminProductStock';
import AdminBuyerList from './pages/AdminBuyerList';
import AdminOrderHistory from './pages/AdminOrderHistory';
import AdminSettings from './pages/AdminSettings';
import CustomerDashboard from './pages/CustomerDashboard';
import CustomerProducts from './pages/CustomerProducts';
import ProductDetail from './pages/ProductDetail';
import CustomerCart from './pages/CustomerCart';
import CustomerCheckout from './pages/CustomerCheckout';
import CustomerOrders from './pages/CustomerOrders';
import CustomerOrderHistory from './pages/CustomerOrderHistory';
import CustomerSettings from './pages/CustomerSettings';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <OrdersProvider>
        <CartProvider>
          <Router>
            <div className="App">
              <Navbar />
              <main className="main-content">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  
                  {/* Admin Routes */}
                  <Route
                    path="/admin/dashboard"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/orders"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminOrders />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/orders/history"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminOrderHistory />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/stock"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminProductStock />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/buyers"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminBuyerList />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/settings"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminSettings />
                      </ProtectedRoute>
                    }
                  />
                  
                  {/* Customer Routes */}
                  <Route
                    path="/customer/dashboard"
                    element={
                      <ProtectedRoute requiredRole="customer">
                        <CustomerDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/customer/products"
                    element={
                      <ProtectedRoute requiredRole="customer">
                        <CustomerProducts />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/customer/products/:id"
                    element={
                      <ProtectedRoute requiredRole="customer">
                        <ProductDetail />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/customer/cart"
                    element={
                      <ProtectedRoute requiredRole="customer">
                        <CustomerCart />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/customer/checkout"
                    element={
                      <ProtectedRoute requiredRole="customer">
                        <CustomerCheckout />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/customer/orders"
                    element={
                      <ProtectedRoute requiredRole="customer">
                        <CustomerOrders />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/customer/orders/history"
                    element={
                      <ProtectedRoute requiredRole="customer">
                        <CustomerOrderHistory />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/customer/settings"
                    element={
                      <ProtectedRoute requiredRole="customer">
                        <CustomerSettings />
                      </ProtectedRoute>
                    }
                  />
                  
                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </div>
          </Router>
        </CartProvider>
      </OrdersProvider>
    </AuthProvider>
  );
}

export default App;
