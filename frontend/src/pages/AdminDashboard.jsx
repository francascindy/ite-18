import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsAPI } from '../services/api';
import LoadingScreen from '../components/LoadingScreen';
import ConfirmModal from '../components/ConfirmModal';
import MessageModal from '../components/MessageModal';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [showMessage, setShowMessage] = useState(false);
  const [messageType, setMessageType] = useState('success');
  const [messageText, setMessageText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: '',
    description: '',
    stock: ''
  });

  useEffect(() => {
    loadCategories();
    loadProducts();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await productsAPI.getCategories();
      if (Array.isArray(data) && data.length > 0) {
        setCategories(data);
        // Set default category to first available category if formData.category is empty
        if (!formData.category) {
          setFormData(prev => ({ ...prev, category: data[0] }));
        }
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const loadProducts = async () => {
    setIsLoadingData(true);
    try {
      const data = await productsAPI.getAll();
      console.log('Products loaded:', data);
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error loading products:', error);
      setMessageType('error');
      setMessageText('Failed to load products: ' + error.message);
      setShowMessage(true);
      setProducts([]); // Set empty array on error
    } finally {
      setIsLoadingData(false);
    }
  };

  // Pagination logic
  const totalPages = Math.ceil(products.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = products.slice(startIndex, startIndex + itemsPerPage);

  const stats = {
    totalProducts: products.length,
    totalStock: products.reduce((sum, p) => sum + (parseInt(p.stock) || 0), 0),
    totalValue: products.reduce((sum, p) => sum + ((parseFloat(p.price) || 0) * (parseInt(p.stock) || 0)), 0),
    categories: [...new Set(products.map(p => p.category).filter(Boolean))].length
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setIsLoading(true);
    
    try {
      if (editingProduct) {
        // Update existing product
        await productsAPI.update(editingProduct.id, formData);
        setMessageType('success');
        setMessageText('Product updated successfully!');
      } else {
        // Add new product
        await productsAPI.create(formData);
        setMessageType('success');
        setMessageText('Product added successfully!');
      }

      // Reload products and categories
      await loadCategories();
      await loadProducts();

      // Reset form
      setFormData({
        name: '',
        price: '',
        category: categories.length > 0 ? categories[0] : '',
        description: '',
        stock: ''
      });
      setEditingProduct(null);
      setShowAddForm(false);
      setShowMessage(true);
    } catch (error) {
      setMessageType('error');
      setMessageText('Failed to save product: ' + error.message);
      setShowMessage(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    // Use product's category if it exists in categories, otherwise use first available category
    const categoryToUse = categories.includes(product.category) 
      ? product.category 
      : (categories.length > 0 ? categories[0] : '');
    setFormData({
      name: product.name,
      price: product.price.toString(),
      category: categoryToUse,
      description: product.description || '',
      stock: product.stock.toString()
    });
    setShowAddForm(true);
  };

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (productToDelete) {
      setIsLoading(true);
      try {
        await productsAPI.delete(productToDelete.id);
        setMessageType('success');
        setMessageText('Product deleted successfully!');
        setShowMessage(true);
        await loadProducts();
      } catch (error) {
        setMessageType('error');
        setMessageText('Failed to delete product: ' + error.message);
        setShowMessage(true);
      } finally {
        setIsLoading(false);
        setProductToDelete(null);
      }
    }
  };

  const handleCancel = () => {
    setShowAddForm(false);
    setEditingProduct(null);
    setFormData({
      name: '',
      price: '',
      category: categories.length > 0 ? categories[0] : '',
      description: '',
      stock: ''
    });
  };

  if (isLoadingData) {
    return (
      <div className="admin-dashboard">
        <LoadingScreen message="Loading products..." />
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {isLoading && <LoadingScreen message="Processing..." />}
      <div className="container">
        <div className="dashboard-header">
          <h1>Admin Dashboard</h1>
          <div className="header-actions">
            <Link to="/admin/orders" className="orders-btn">
              Manage Orders
            </Link>
            <Link to="/admin/orders/history" className="history-btn">
              Order History
            </Link>
            <Link to="/admin/stock" className="stock-btn">
              Product Stock
            </Link>
            <Link to="/admin/buyers" className="buyers-btn">
              Buyer List
            </Link>
            <button 
              className="add-product-btn"
              onClick={() => setShowAddForm(true)}
            >
              + Add New Product
            </button>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-info">
              <p className="stat-label">Total Products</p>
              <p className="stat-value">{stats.totalProducts}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-info">
              <p className="stat-label">Total Stock</p>
              <p className="stat-value">{stats.totalStock}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <div className="stat-info">
              <p className="stat-label">Total Value</p>
              <p className="stat-value">${stats.totalValue.toFixed(2)}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🏷️</div>
            <div className="stat-info">
              <p className="stat-label">Categories</p>
              <p className="stat-value">{stats.categories}</p>
            </div>
          </div>
        </div>

        {showAddForm && (
          <div className="form-modal">
            <div className="form-card">
              <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Product Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Price *</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      step="0.01"
                      min="0"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Category *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="Sofa">Sofa</option>
                      <option value="Chair">Chair</option>
                      <option value="Table">Table</option>
                      <option value="Bed">Bed</option>
                      <option value="Cabinet">Cabinet</option>
                      <option value="Lamp">Lamp</option>
                      <option value="Shelf">Shelf</option>
                      <option value="Mirror">Mirror</option>
                      <option value="Rug">Rug</option>
                      <option value="Decor">Decor</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Stock *</label>
                    <input
                      type="number"
                      name="stock"
                      value={formData.stock}
                      onChange={handleInputChange}
                      min="0"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                  />
                </div>

                <div className="form-actions">
                  <button type="submit" className="submit-btn">
                    {editingProduct ? 'Update Product' : 'Add Product'}
                  </button>
                  <button type="button" onClick={handleCancel} className="cancel-btn">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="products-section">
          <h2>Product Management</h2>
          {products.length > 0 && (
            <div className="products-info">
              <p>Showing {paginatedProducts.length} of {products.length} products</p>
            </div>
          )}
          <div className="products-table-container">
            <table className="products-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedProducts.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                      <p>No products found. Click "Add New Product" to get started!</p>
                    </td>
                  </tr>
                ) : (
                  paginatedProducts.map(product => (
                    <tr key={product.id}>
                      <td>{product.id}</td>
                      <td>{product.name}</td>
                      <td>{product.category}</td>
                      <td>${parseFloat(product.price).toFixed(2)}</td>
                      <td>{product.stock}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="edit-btn"
                            onClick={() => handleEdit(product)}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            className="delete-btn"
                            onClick={() => handleDeleteClick(product)}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="pagination-btn"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              <div className="page-numbers">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    className={`page-number ${currentPage === page ? 'active' : ''}`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}
              </div>
              <button
                className="pagination-btn"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setProductToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Product"
        message={`Are you sure you want to delete "${productToDelete?.name}"? This action cannot be undone.`}
        confirmText="Yes, Delete"
        cancelText="Cancel"
      />

      <MessageModal
        isOpen={showMessage}
        onClose={() => setShowMessage(false)}
        type={messageType}
        message={messageText}
      />
    </div>
  );
};

export default AdminDashboard;

