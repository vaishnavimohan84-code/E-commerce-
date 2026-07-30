import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

// Dynamically load the Razorpay checkout script
const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (document.getElementById("razorpay-sdk")) return resolve(true);
    const script = document.createElement("script");
    script.id = "razorpay-sdk";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const Checkout = () => {
  const { cartItems, itemsPrice, shippingPrice, taxPrice, totalPrice, clearCart } = useCart();
  const { userInfo } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  });
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const placeOrderRecord = async (paymentResult) => {
    const orderItems = cartItems.map((item) => ({
      product: item._id,
      name: item.name,
      image: item.image,
      price: item.price,
      qty: item.qty,
    }));

    const { data: order } = await api.post("/orders", {
      orderItems,
      shippingAddress: address,
      paymentMethod: "Razorpay",
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
    });

    if (paymentResult) {
      await api.put(`/orders/${order._id}/pay`, paymentResult);
    }

    clearCart();
    navigate(`/order-success/${order._id}`);
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setError("");
    setProcessing(true);

    try {
      const sdkReady = await loadRazorpayScript();
      if (!sdkReady) {
        setError("Razorpay SDK failed to load. Check your internet connection.");
        setProcessing(false);
        return;
      }

      const { data: razorpayOrder } = await api.post("/payments/razorpay/order", {
        amount: totalPrice,
      });

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_placeholder",
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: "ShopEase",
        description: "Order Payment",
        order_id: razorpayOrder.id,
        handler: async (response) => {
          try {
            const { data: verification } = await api.post("/payments/razorpay/verify", response);
            if (verification.verified) {
              await placeOrderRecord({
                id: response.razorpay_payment_id,
                status: "completed",
                update_time: new Date().toISOString(),
                email_address: userInfo.email,
              });
            } else {
              setError("Payment verification failed.");
            }
          } catch (err) {
            setError(err.response?.data?.message || "Payment verification error");
          } finally {
            setProcessing(false);
          }
        },
        prefill: {
          name: userInfo.name,
          email: userInfo.email,
        },
        theme: { color: "#4f46e5" },
        modal: {
          ondismiss: () => setProcessing(false),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
      setProcessing(false);
    }
  };

  return (
    <div className="container checkout-page">
      <h2>Checkout</h2>
      <div className="checkout-layout">
        <form className="address-form" onSubmit={handlePayment}>
          <h3>Shipping Address</h3>
          <input name="street" placeholder="Street Address" value={address.street} onChange={handleChange} required />
          <input name="city" placeholder="City" value={address.city} onChange={handleChange} required />
          <input name="state" placeholder="State" value={address.state} onChange={handleChange} required />
          <input name="postalCode" placeholder="Postal Code" value={address.postalCode} onChange={handleChange} required />
          <input name="country" placeholder="Country" value={address.country} onChange={handleChange} required />

          {error && <p className="error">{error}</p>}

          <button type="submit" className="btn-primary full-width" disabled={processing}>
            {processing ? "Processing..." : `Pay ₹${totalPrice.toFixed(2)} with Razorpay`}
          </button>
        </form>

        <div className="cart-summary">
          <h3>Order Summary</h3>
          {cartItems.map((item) => (
            <div key={item._id} className="summary-row">
              <span>{item.name} × {item.qty}</span>
              <span>₹{(item.price * item.qty).toFixed(2)}</span>
            </div>
          ))}
          <div className="summary-row"><span>Shipping:</span><span>₹{shippingPrice.toFixed(2)}</span></div>
          <div className="summary-row"><span>Tax:</span><span>₹{taxPrice.toFixed(2)}</span></div>
          <div className="summary-row total"><span>Total:</span><span>₹{totalPrice.toFixed(2)}</span></div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
