import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    productCount: null,
    orderCount: null,
    revenue: null,
    pendingCount: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [{ data: productData }, { data: orders }] = await Promise.all([
          api.get("/products", { params: { limit: 1 } }),
          api.get("/orders"),
        ]);

        const revenue = orders.reduce((sum, o) => sum + (o.isPaid ? o.totalPrice : 0), 0);
        const pendingCount = orders.filter((o) => o.status === "Pending").length;

        setStats({
          productCount: productData.total ?? productData.products?.length ?? 0,
          orderCount: orders.length,
          revenue,
          pendingCount,
        });
      } catch (err) {
        setError("Could not load dashboard stats.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div>
      <h2>Dashboard</h2>
      <p style={{ color: "var(--muted)", marginBottom: "1.5rem" }}>
        Quick overview of your store.
      </p>

      {error && <p className="error">{error}</p>}

      <div className="admin-stat-grid">
        <div className="admin-stat-card">
          <span className="admin-stat-label">Products</span>
          <span className="admin-stat-value">{loading ? "…" : stats.productCount}</span>
          <Link to="/admin/products">Manage products →</Link>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-label">Orders</span>
          <span className="admin-stat-value">{loading ? "…" : stats.orderCount}</span>
          <Link to="/admin/orders">Manage orders →</Link>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-label">Pending Orders</span>
          <span className="admin-stat-value">{loading ? "…" : stats.pendingCount}</span>
          <Link to="/admin/orders">Review →</Link>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-label">Revenue (Paid)</span>
          <span className="admin-stat-value">
            {loading ? "…" : `₹${stats.revenue.toFixed(2)}`}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
