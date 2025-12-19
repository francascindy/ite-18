import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsAPI } from '../services/api';
import LoadingScreen from '../components/LoadingScreen';
import MessageModal from '../components/MessageModal';
import './AdminProductStock.css';

const AdminProductStock = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showMessage, setShowMessage] = useState(false);
  const [messageType, setMessageType] = useState('success');
  const [messageText, setMessageText] = useState('');
  const [filterStatus, setFilterStatus] = useState('All'); // All, Available, Low Stock, Out of Stock
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [products, filterStatus, searchTerm]);

  const loadProducts = async () => {
    setIsLoading(true);
    try {
      const data = await productsAPI.getAll();
      setProducts(data);
    } catch (error) {
      setMessageType('error');
      setMessageText('Failed to load products: ' + error.message);
      setShowMessage(true);
    } finally {
      setIsLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = [...products];

    // Filter by status
    if (filterStatus !== 'All') {
      filtered = filtered.filter(product => {
        if (filterStatus === 'Out of Stock') {
          return product.stock === 0;
        }
        return product.stock_status === filterStatus;
      });
    }

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term)
      );
    }

    setFilteredProducts(filtered);
  };

  const getStockStatusClass = (product) => {
    if (product.stock === 0) return 'out-of-stock';
    if (product.stock_status === 'Low Stock') return 'low-stock';
    return 'available';
  };

  const getStockStatusBadge = (product) => {
    if (product.stock === 0) return { text: 'Out of Stock', class: 'badge-out-of-stock' };
    if (product.stock_status === 'Low Stock') return { text: 'Low Stock', class: 'badge-low-stock' };
    return { text: 'Available', class: 'badge-available' };
  };

  const stats = {
    total: products.length,
    available: products.filter(p => p.stock_status === 'Available').length,
    lowStock: products.filter(p => p.stock_status === 'Low Stock').length,
    outOfStock: products.filter(p => p.stock === 0).length
  };

  if (isLoading) {
    return <LoadingScreen message="Loading product stock..." />;
  }

  return (
    <div className="admin-product-stock">
      <div className="container">
        <div className="stock-header">
          <h1 className="page-title">Product Stock Management</h1>
          <Link to="/admin/dashboard" className="back-dashboard-btn">
            ← Back to Dashboard
          </Link>
        </div>

        <div className="stock-stats">
          <div className="stat-card stat-total">
            <div className="stat-icon">📦</div>
            <div className="stat-info">
              <p className="stat-label">Total Products</p>
              <p className="stat-value">{stats.total}</p>
            </div>
          </div>
          <div className="stat-card stat-available">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <p className="stat-label">Available</p>
              <p className="stat-value">{stats.available}</p>
            </div>
          </div>
          <div className="stat-card stat-low">
            <div className="stat-icon">⚠️</div>
            <div className="stat-info">
              <p className="stat-label">Low Stock</p>
              <p className="stat-value">{stats.lowStock}</p>
            </div>
          </div>
          <div className="stat-card stat-out">
            <div className="stat-icon">❌</div>
            <div className="stat-info">
              <p className="stat-label">Out of Stock</p>
              <p className="stat-value">{stats.outOfStock}</p>
            </div>
          </div>
        </div>

        <div className="stock-filters">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>
          <div className="status-filters">
            {['All', 'Available', 'Low Stock', 'Out of Stock'].map(status => (
              <button
                key={status}
                className={`status-filter-btn ${filterStatus === status ? 'active' : ''}`}
                onClick={() => setFilterStatus(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="stock-table-container">
          <table className="stock-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Category</th>
                <th>Current Stock</th>
                <th>Stock Status</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map(product => {
                  const badge = getStockStatusBadge(product);
                  return (
                    <tr key={product.id} className={`stock-row ${getStockStatusClass(product)}`}>
                      <td className="product-name-cell">
                        <strong>{product.name}</strong>
                      </td>
                      <td>{product.category}</td>
                      <td className="stock-quantity">
                        <span className={`quantity-badge ${getStockStatusClass(product)}`}>
                          {product.stock}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${badge.class}`}>
                          {badge.text}
                        </span>
                      </td>
                      <td>${parseFloat(product.price).toFixed(2)}</td>
                      <td>
                        <Link 
                          to={`/admin/dashboard`}
                          className="manage-btn"
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="no-products">
                    No products found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <MessageModal
        isOpen={showMessage}
        onClose={() => setShowMessage(false)}
        type={messageType}
        message={messageText}
      />
    </div>
  );
};

export default AdminProductStock;
