import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { productsAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import LoadingScreen from '../components/LoadingScreen';
import MessageModal from '../components/MessageModal';
import './Products.css';

const CustomerProducts = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState(''); // Input value
  const [appliedSearchTerm, setAppliedSearchTerm] = useState(''); // Actually applied search term
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [showMessage, setShowMessage] = useState(false);
  const [messageText, setMessageText] = useState('');
  const itemsPerPage = 9;

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [selectedCategory, appliedSearchTerm]);

  const loadCategories = async () => {
    try {
      const data = await productsAPI.getCategories();
      setCategories(['All', ...data]);
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const loadProducts = async () => {
    setIsLoading(true);
    try {
      const category = selectedCategory === 'All' ? null : selectedCategory;
      const search = appliedSearchTerm || null;
      const data = await productsAPI.getAll(category, search);
      setProducts(data);
    } catch (error) {
      setMessageText('Failed to load products: ' + error.message);
      setShowMessage(true);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredProducts = useMemo(() => {
    return products;
  }, [products]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleFilter = () => {
    setAppliedSearchTerm(searchTerm);
    setCurrentPage(1);
  };

  const handleClear = () => {
    setSearchTerm('');
    setAppliedSearchTerm('');
    setCurrentPage(1);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleFilter();
    }
  };

  if (isLoading) {
    return <LoadingScreen message="Loading products..." />;
  }

  return (
    <div className="products-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate('/customer/dashboard')}>
          ← Back to Dashboard
        </button>
        <h1 className="page-title">Our Products</h1>
        
        <div className="filters-section">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={handleSearchChange}
              onKeyPress={handleKeyPress}
              className="search-input"
            />
            <div className="search-actions">
              <button
                className="filter-btn"
                onClick={handleFilter}
                disabled={isLoading}
              >
                Filter
              </button>
              {(searchTerm || appliedSearchTerm) && (
                <button
                  className="clear-btn"
                  onClick={handleClear}
                  disabled={isLoading}
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          
          <div className="category-filters">
            {categories.map(category => (
              <button
                key={category}
                className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => handleCategoryChange(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="results-info">
          <p>Showing {paginatedProducts.length} of {filteredProducts.length} products</p>
        </div>

        {paginatedProducts.length > 0 ? (
          <>
            <div className="products-grid">
              {paginatedProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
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
          </>
        ) : (
          <div className="no-results">
            <p>No products found matching your criteria.</p>
          </div>
        )}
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

export default CustomerProducts;

