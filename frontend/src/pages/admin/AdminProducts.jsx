import { useEffect, useState } from "react";
import api from "../../api/axios";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  image: "",
  category: "",
  brand: "",
  countInStock: "",
};

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/products", { params: { limit: 100 } });
      setProducts(data.products);
    } catch (err) {
      setError("Could not load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
      category: product.category,
      brand: product.brand,
      countInStock: product.countInStock,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    const payload = {
      ...form,
      price: Number(form.price),
      countInStock: Number(form.countInStock),
    };

    try {
      if (editingId) {
        const { data } = await api.put(`/products/${editingId}`, payload);
        setProducts((prev) => prev.map((p) => (p._id === editingId ? data : p)));
      } else {
        const { data } = await api.post("/products", payload);
        setProducts((prev) => [data, ...prev]);
      }
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <form className="address-form" onSubmit={handleSubmit} style={{ marginBottom: "1.5rem" }}>
        <h3>{editingId ? "Edit Product" : "Add New Product"}</h3>
        {error && <p className="error">{error}</p>}

        <input name="name" placeholder="Product Name" value={form.name} onChange={handleChange} required />
        <input name="description" placeholder="Description" value={form.description} onChange={handleChange} required />
        <input name="image" placeholder="Image URL" value={form.image} onChange={handleChange} required />

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <input name="category" placeholder="Category" value={form.category} onChange={handleChange} required style={{ flex: 1 }} />
          <input name="brand" placeholder="Brand" value={form.brand} onChange={handleChange} style={{ flex: 1 }} />
        </div>

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <input name="price" type="number" min="0" step="0.01" placeholder="Price (₹)" value={form.price} onChange={handleChange} required style={{ flex: 1 }} />
          <input name="countInStock" type="number" min="0" placeholder="Stock Qty" value={form.countInStock} onChange={handleChange} required style={{ flex: 1 }} />
        </div>

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Update Product" : "Add Product"}
          </button>
          {editingId && (
            <button type="button" className="btn-primary" style={{ background: "#9ca3af" }} onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <h3>All Products ({products.length})</h3>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="orders-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td><img src={p.image} alt={p.name} width="45" style={{ borderRadius: 6, objectFit: "cover" }} /></td>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>₹{p.price}</td>
                <td>{p.countInStock}</td>
                <td style={{ display: "flex", gap: "0.5rem" }}>
                  <button className="action-btn" style={{ color: "#4f46e5" }} onClick={() => handleEdit(p)}>Edit</button>
                  <button className="action-btn" onClick={() => handleDelete(p._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminProducts;
