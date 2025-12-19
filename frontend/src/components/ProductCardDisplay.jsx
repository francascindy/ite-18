import { Link } from 'react-router-dom';
import './ProductCard.css';

const ProductCardDisplay = ({ product }) => {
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
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCardDisplay;
