import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const Navbar = () => {
  const { userInfo, logout } = useAuth();
  const { cartItems } = useCart();
  const navigate = useNavigate();

  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        Shop<span>Ease</span>
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/cart">
          Cart {cartCount > 0 && <span className="badge">{cartCount}</span>}
        </Link>

        {userInfo ? (
          <>
            <Link to="/orders">My Orders</Link>
            <Link to="/profile">My Account</Link>
            {userInfo.role === "admin" && <Link to="/admin">Admin</Link>}
            <span className="nav-user">Hi, {userInfo.name.split(" ")[0]}</span>
            <button className="link-btn" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
