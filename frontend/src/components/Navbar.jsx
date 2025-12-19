import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { getTotalItems } = useCart();
  const { user, logout, isAdmin, isCustomer } = useAuth();
  const cartCount = getTotalItems();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    closeMobileMenu();
  };

  const getDashboardPath = () => {
    if (isAdmin()) return '/admin/dashboard';
    if (isCustomer()) return '/customer/dashboard';
    return '/';
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to={getDashboardPath()} className="nav-logo" onClick={closeMobileMenu}>
          <span className="logo-icon">🛋️</span>
          <span className="logo-text">Buy & Sell</span>
        </Link>
        
        {user ? (
          <ul className={`nav-menu ${mobileMenuOpen ? 'active' : ''}`}>
            {isCustomer() && (
              <>
                <li>
                  <Link 
                    to="/customer/dashboard" 
                    className={`nav-link ${location.pathname === '/customer/dashboard' ? 'active' : ''}`}
                    onClick={closeMobileMenu}
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/customer/products" 
                    className={`nav-link ${location.pathname === '/customer/products' ? 'active' : ''}`}
                    onClick={closeMobileMenu}
                  >
                    Products
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/customer/cart" 
                    className={`nav-link cart-link ${location.pathname === '/customer/cart' ? 'active' : ''}`}
                    onClick={closeMobileMenu}
                  >
                    <span>Cart</span>
                    {cartCount > 0 && (
                      <span className="cart-badge">{cartCount}</span>
                    )}
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/customer/orders" 
                    className={`nav-link ${location.pathname === '/customer/orders' ? 'active' : ''}`}
                    onClick={closeMobileMenu}
                  >
                    My Orders
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/customer/orders/history" 
                    className={`nav-link ${location.pathname === '/customer/orders/history' ? 'active' : ''}`}
                    onClick={closeMobileMenu}
                  >
                    Order History
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/customer/settings" 
                    className={`nav-link ${location.pathname === '/customer/settings' ? 'active' : ''}`}
                    onClick={closeMobileMenu}
                  >
                    Settings
                  </Link>
                </li>
              </>
            )}
            {isAdmin() && (
              <>
                <li>
                  <Link 
                    to="/admin/dashboard" 
                    className={`nav-link ${location.pathname === '/admin/dashboard' ? 'active' : ''}`}
                    onClick={closeMobileMenu}
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/admin/orders" 
                    className={`nav-link ${location.pathname === '/admin/orders' ? 'active' : ''}`}
                    onClick={closeMobileMenu}
                  >
                    Orders
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/admin/orders/history" 
                    className={`nav-link ${location.pathname === '/admin/orders/history' ? 'active' : ''}`}
                    onClick={closeMobileMenu}
                  >
                    Order History
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/admin/stock" 
                    className={`nav-link ${location.pathname === '/admin/stock' ? 'active' : ''}`}
                    onClick={closeMobileMenu}
                  >
                    Product Stock
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/admin/buyers" 
                    className={`nav-link ${location.pathname === '/admin/buyers' ? 'active' : ''}`}
                    onClick={closeMobileMenu}
                  >
                    Buyer List
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/admin/settings" 
                    className={`nav-link ${location.pathname === '/admin/settings' ? 'active' : ''}`}
                    onClick={closeMobileMenu}
                  >
                    Settings
                  </Link>
                </li>
              </>
            )}
            <li className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-role">({user.role})</span>
            </li>
            <li>
              <button className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </li>
          </ul>
        ) : (
          <ul className={`nav-menu ${mobileMenuOpen ? 'active' : ''}`}>
            <li>
              <Link 
                to="/login" 
                className="nav-link"
                onClick={closeMobileMenu}
              >
                Login
              </Link>
            </li>
          </ul>
        )}

        <button 
          className={`mobile-menu-toggle ${mobileMenuOpen ? 'active' : ''}`}
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;

