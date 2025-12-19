import { useParams, useNavigate } from 'react-router-dom';
import { productsAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useState, useEffect } from 'react';
import LoadingScreen from '../components/LoadingScreen';
import MessageModal from '../components/MessageModal';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showMessage, setShowMessage] = useState(false);
  const [messageText, setMessageText] = useState('');

  // Auto-close success modal after 2 seconds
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

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    setIsLoading(true);
    try {
      const data = await productsAPI.getById(id);
      setProduct(data);
    } catch (error) {
      setMessageText('Failed to load product: ' + error.message);
      setShowMessage(true);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingScreen message="Loading product..." />;
  }

  if (!product) {
    return (
      <div className="product-detail">
        <div className="container">
          <p>Product not found</p>
          <button onClick={() => navigate('/customer/products')}>Back to Products</button>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    if (product.stock > 0 && quantity > 0) {
      addToCart(product, quantity);
      setShowSuccessModal(true);
    }
  };

  const handleQuantityChange = (delta) => {
    setQuantity(prev => Math.max(1, Math.min(product.stock || 0, prev + delta)));
  };

  return (
    <div className="product-detail">
      <div className="container">
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>

        <div className="product-detail-content">
          <div className="product-image-section">
            <div className="product-placeholder-large">
              <span className="product-icon-large">📦</span>
              <span className="product-category-badge">{product.category}</span>
            </div>
          </div>

          <div className="product-info-section">
            <h1 className="detail-title">{product.name}</h1>
            <div className="detail-rating">
              <span className="stars">{'⭐'.repeat(Math.floor(parseFloat(product.rating || 0)))}</span>
              <span className="rating-value">{parseFloat(product.rating || 0).toFixed(1)}</span>
              <span className="reviews-count">({product.reviews || 0} reviews)</span>
            </div>
            <p className="detail-price">${parseFloat(product.price).toFixed(2)}</p>
            <p className="detail-description">{product.description}</p>
            
            <div className="detail-meta">
              <div className="meta-item">
                <span className="meta-label">Category:</span>
                <span className="meta-value">{product.category}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Stock:</span>
                <span className="meta-value">{product.stock || 0} available</span>
              </div>
            </div>

            <div className="quantity-section">
              <label>Quantity:</label>
              <div className="quantity-controls">
                <button 
                  className="quantity-btn"
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                >
                  −
                </button>
                <input
                  type="number"
                  value={quantity}
                  readOnly
                  className="quantity-input"
                />
                <button 
                  className="quantity-btn"
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= (product.stock || 0)}
                >
                  +
                </button>
              </div>
            </div>

            <div className="action-buttons">
              <button 
                className="add-cart-btn"
                onClick={handleAddToCart}
                disabled={!product.stock || product.stock === 0}
              >
                Add to Cart
              </button>
              <button 
                className="buy-now-btn"
                onClick={() => {
                  if (product.stock > 0 && quantity > 0) {
                    addToCart(product, quantity);
                    navigate('/customer/cart');
                  }
                }}
                disabled={!product.stock || product.stock === 0}
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>

      <MessageModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        type="success"
        title="Added to Cart!"
        message={`${quantity} x ${product.name} has been added to your cart successfully.`}
      />

      <MessageModal
        isOpen={showMessage}
        onClose={() => setShowMessage(false)}
        type="error"
        message={messageText}
      />
    </div>
  );
};

export default ProductDetail;

