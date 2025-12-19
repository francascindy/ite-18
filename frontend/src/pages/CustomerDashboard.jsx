import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { productsAPI } from '../services/api';
import ProductCardDisplay from '../components/ProductCardDisplay';
import LoadingScreen from '../components/LoadingScreen';
import MessageModal from '../components/MessageModal';
import './CustomerDashboard.css';

const CustomerDashboard = () => {
  const { getTotalItems } = useCart();
  const cartCount = getTotalItems();
  const [mostSoldProducts, setMostSoldProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showMessage, setShowMessage] = useState(false);
  const [messageText, setMessageText] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setIsLoading(true);
    try {
      console.log('Loading products...');
      const [randomProducts, all] = await Promise.all([
        productsAPI.getRandom(15),
        productsAPI.getAll()
      ]);
      console.log('Products loaded:', { random: randomProducts.length, all: all.length });
      setMostSoldProducts(randomProducts || []);
      setAllProducts(all || []);
    } catch (error) {
      console.error('Error loading products:', error);
      setMessageText('Failed to load products: ' + (error.message || 'Unknown error'));
      setShowMessage(true);
      // Set empty arrays on error so UI still renders
      setMostSoldProducts([]);
      setAllProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const totalProducts = allProducts.length;

  if (isLoading) {
    return <LoadingScreen message="Loading dashboard..." />;
  }

  return (
    <div className="customer-dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>Customer Dashboard</h1>
          <div className="dashboard-stats">
            <div className="stat-card">
              <div className="stat-icon">🛒</div>
              <div className="stat-info">
                <p className="stat-label">Items in Cart</p>
                <p className="stat-value">{cartCount}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🛍️</div>
              <div className="stat-info">
                <p className="stat-label">Available Products</p>
                <p className="stat-value">{totalProducts}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="dashboard-actions">
          <Link to="/customer/products" className="action-btn">
            Browse All Products
          </Link>
          <Link to="/customer/cart" className="action-btn secondary">
            View Cart ({cartCount})
          </Link>
          <Link to="/customer/orders" className="action-btn secondary">
            My Orders
          </Link>
        </div>

        <section className="featured-section">
          <h2>Featured Products</h2>
          {mostSoldProducts.length > 0 ? (
            <div className="products-grid">
              {mostSoldProducts.map(product => (
                <ProductCardDisplay key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="no-products">
              <p>No products available at the moment.</p>
            </div>
          )}
        </section>
      </div>

      <MessageModal
        isOpen={showMessage}
        onClose={() => setShowMessage(false)}
        type="error"
        message={messageText}
      />
    </div>
  );
};

export default CustomerDashboard;

