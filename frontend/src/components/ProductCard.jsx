import { Link } from "react-router-dom";

const ProductCard = ({ product }) => {
  return (
    <div className="product-card">
      <Link to={`/product/${product._id}`}>
        <img src={product.image} alt={product.name} />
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
