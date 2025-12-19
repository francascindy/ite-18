import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import MessageModal from './MessageModal';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Auto-close modal after 2 seconds
  useEffect(() => {
    let timer;
    if (showSuccessModal) {
      timer = setTimeout(() => {
        setShowSuccessModal(false);
      }, 2000);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [showSuccessModal]);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent navigation when clicking button
    if (product.stock > 0) {
      addToCart(product, 1);
      setShowSuccessModal(true);
    }
  };

  return (
    <div className="product-card">
      <Link to={`/customer/products/${product.id}`} className="product-link">
        <div className="product-header">
          <span className="product-category-badge">{product.category}</span>
          <span className={`product-stock ${product.stock === 0 ? 'out-of-stock' : (product.stock_status === 'Low Stock' ? 'low-stock' : 'in-stock')}`}>
            {product.stock === 0 ? 'Out of Stock' : `${product.stock_status} (${product.stock})`}
          </span>
        </div>
        <div className="product-info">
          <h3 className="product-name">{product.name}</h3>
          <p className="product-description">
            {product.description ? 
              (product.description.length > 100 
                ? `${product.description.substring(0, 100)}...` 
                : product.description) 
              : 'No description available'}
          </p>
          <div className="product-rating">
            <span className="stars">{'⭐'.repeat(Math.floor(product.rating || 0))}</span>
            <span className="rating-text">({product.reviews || 0} reviews)</span>
          </div>
          <div className="product-footer">
            <div className="price-section">
              <span className="product-price">${parseFloat(product.price).toFixed(2)}</span>
              <span className="stock-info">Qty: {product.stock || 0}</span>
            </div>
            <button 
              className="add-to-cart-btn"
              onClick={handleAddToCart}
              disabled={!product.stock || product.stock === 0}
              aria-label={`Add ${product.name} to cart`}
            >
              {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </button>
          </div>
        </div>
      </Link>

      <MessageModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        type="success"
        title="Added to Cart!"
        message={`${product.name} has been added to your cart successfully.`}
      />
    </div>
  );
};

export default ProductCard;

