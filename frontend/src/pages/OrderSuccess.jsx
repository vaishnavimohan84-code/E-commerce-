import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";

const OrderSuccess = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await api.get(`/orders/${id}`);
        setOrder(data);
      } catch (err) {
        setError("Could not load order details");
      }
    };
    fetchOrder();
  }, [id]);

  if (error) return <div className="container"><p className="error">{error}</p></div>;
  if (!order) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="container order-success">
      <h2>{order.isPaid ? "🎉 Order Placed Successfully!" : "Order Created"}</h2>
      <p>Order ID: <strong>{order._id}</strong></p>
      <p>Status: <strong>{order.status}</strong></p>

      <h3>Shipping Address</h3>
      <p>
        {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
        {order.shippingAddress.postalCode}, {order.shippingAddress.country}
      </p>

      <h3>Items</h3>
      <table className="orders-table">
        <tbody>
          {order.orderItems.map((item) => (
            <tr key={item.product}>
              <td><img src={item.image} alt={item.name} width="50" /></td>
              <td>{item.name}</td>
              <td>{item.qty} × ₹{item.price}</td>
              <td>₹{(item.qty * item.price).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="cart-summary" style={{ marginTop: "1rem" }}>
        <div className="summary-row"><span>Items:</span><span>₹{order.itemsPrice.toFixed(2)}</span></div>
        <div className="summary-row"><span>Shipping:</span><span>₹{order.shippingPrice.toFixed(2)}</span></div>
        <div className="summary-row"><span>Tax:</span><span>₹{order.taxPrice.toFixed(2)}</span></div>
        <div className="summary-row total"><span>Total:</span><span>₹{order.totalPrice.toFixed(2)}</span></div>
      </div>

      <Link to="/" className="btn-primary" style={{ display: "inline-block", marginTop: "1rem" }}>
        Continue Shopping
      </Link>
    </div>
  );
};

export default OrderSuccess;
