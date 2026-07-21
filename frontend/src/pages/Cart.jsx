import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const Cart = () => {
  const { cartItems, updateQty, removeFromCart, itemsPrice, shippingPrice, taxPrice, totalPrice } = useCart();
  const { userInfo } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    navigate(userInfo ? "/checkout" : "/login?redirect=/checkout");
  };

  if (cartItems.length === 0) {
    return (
      <div className="container">
        <h2>Your Cart is Empty</h2>
        <Link to="/" className="btn-primary">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="container cart-page">
      <h2>Shopping Cart</h2>
      <div className="cart-layout">
        <div className="cart-items">
          {cartItems.map((item) => (
            <div key={item._id} className="cart-item">
              <img src={item.image} alt={item.name} />
              <div className="cart-item-info">
                <Link to={`/product/${item._id}`}>{item.name}</Link>
                <p>₹{item.price} each</p>
              </div>
              <select
                value={item.qty}
                onChange={(e) => updateQty(item._id, Number(e.target.value))}
              >
                {[...Array(10).keys()].map((x) => (
                  <option key={x + 1} value={x + 1}>{x + 1}</option>
                ))}
              </select>
              <span className="line-total">₹{(item.price * item.qty).toFixed(2)}</span>
              <button className="remove-btn" onClick={() => removeFromCart(item._id)}>✕</button>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-row"><span>Items:</span><span>₹{itemsPrice.toFixed(2)}</span></div>
          <div className="summary-row"><span>Shipping:</span><span>₹{shippingPrice.toFixed(2)}</span></div>
          <div className="summary-row"><span>Tax (5%):</span><span>₹{taxPrice.toFixed(2)}</span></div>
          <div className="summary-row total"><span>Total:</span><span>₹{totalPrice.toFixed(2)}</span></div>
          <button className="btn-primary full-width" onClick={handleCheckout}>
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
