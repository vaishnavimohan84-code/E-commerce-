import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const Profile = () => {
  const { userInfo, updateUserInfo } = useAuth();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
    password: "",
    confirmPassword: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get("/auth/profile");
        setForm((prev) => ({
          ...prev,
          name: data.name || "",
          phone: data.phone || "",
          street: data.address?.street || "",
          city: data.address?.city || "",
          state: data.address?.state || "",
          postalCode: data.address?.postalCode || "",
          country: data.address?.country || "",
        }));
      } catch (err) {
        setError("Could not load your profile.");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (form.password && form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      const payload = {
        name: form.name,
        phone: form.phone,
        address: {
          street: form.street,
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: form.country,
        },
      };
      if (form.password) payload.password = form.password;

      const { data } = await api.put("/auth/profile", payload);
      updateUserInfo(data);
      setMessage("Profile updated successfully.");
      setForm((prev) => ({ ...prev, password: "", confirmPassword: "" }));
    } catch (err) {
      setError(err.response?.data?.message || "Update failed");
    }
  };

  if (loading) return <div className="container"><p>Loading profile...</p></div>;

  return (
    <div className="container auth-page">
      <form className="auth-form" onSubmit={handleSubmit} style={{ maxWidth: 480 }}>
        <h2>My Account</h2>
        <p className="hint">Logged in as {userInfo?.email}</p>

        {message && <p style={{ color: "#16a34a" }}>{message}</p>}
        {error && <p className="error">{error}</p>}

        <input name="name" placeholder="Full Name" value={form.name} onChange={handleChange} required />
        <input name="phone" placeholder="Phone Number" value={form.phone} onChange={handleChange} />

        <h3 style={{ marginTop: "0.5rem" }}>Shipping Address</h3>
        <input name="street" placeholder="Street Address" value={form.street} onChange={handleChange} />
        <input name="city" placeholder="City" value={form.city} onChange={handleChange} />
        <input name="state" placeholder="State" value={form.state} onChange={handleChange} />
        <input name="postalCode" placeholder="Postal Code" value={form.postalCode} onChange={handleChange} />
        <input name="country" placeholder="Country" value={form.country} onChange={handleChange} />

        <h3 style={{ marginTop: "0.5rem" }}>Change Password</h3>
        <input name="password" type="password" placeholder="New Password (leave blank to keep current)" value={form.password} onChange={handleChange} minLength={6} />
        <input name="confirmPassword" type="password" placeholder="Confirm New Password" value={form.confirmPassword} onChange={handleChange} minLength={6} />

        <button type="submit" className="btn-primary full-width">Save Changes</button>
        <p><Link to="/orders">View My Orders →</Link></p>
      </form>
    </div>
  );
};

export default Profile;
