import { Link } from "react-router-dom";

const fallbackImage = "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=500";

const ProductCard = ({ product }) => {
  return (
    <div className="product-card">
      <Link to={`/product/${product._id}`}>
        <img
          src={product.image}
          alt={product.name}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = fallbackImage;
          }}
        />
        <h3>{product.name}</h3>
      </Link>
      <p className="category">{product.category}</p>
      <div className="card-footer">
        <span className="price">₹{product.price}</span>
        <span className="rating">⭐ {product.rating}</span>
      </div>
    </div>
  );
};

export default ProductCard;
