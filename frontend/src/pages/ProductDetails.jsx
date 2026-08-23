import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";

const fallbackImage = "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=500";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data);
      } catch (err) {
        setError("Product not found");
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product, qty);
    navigate("/cart");
  };

  if (error) return <div className="container"><p className="error">{error}</p></div>;
  if (!product) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="container product-details">
      <img
        src={product.image}
        alt={product.name}
        className="detail-image"
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = fallbackImage;
        }}
      />
      <div className="detail-info">
        <h2>{product.name}</h2>
        <p className="category">{product.category} · {product.brand}</p>
        <p className="rating">⭐ {product.rating} ({product.numReviews} reviews)</p>
        <p className="description">{product.description}</p>
        <p className="price-large">₹{product.price}</p>
        <p className={product.countInStock > 0 ? "in-stock" : "out-of-stock"}>
          {product.countInStock > 0 ? `In Stock (${product.countInStock} available)` : "Out of Stock"}
        </p>

        {product.countInStock > 0 && (
          <div className="qty-row">
            <label htmlFor="qty">Qty:</label>
            <select id="qty" value={qty} onChange={(e) => setQty(Number(e.target.value))}>
              {[...Array(Math.min(product.countInStock, 10)).keys()].map((x) => (
                <option key={x + 1} value={x + 1}>{x + 1}</option>
              ))}
            </select>
          </div>
        )}

        <button
          className="btn-primary"
          disabled={product.countInStock === 0}
          onClick={handleAddToCart}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductDetails;
