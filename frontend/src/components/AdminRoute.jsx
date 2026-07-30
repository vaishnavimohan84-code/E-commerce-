import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Only lets admins through. Redirects authenticated non-admins to home, and
// unauthenticated users to login while preserving the original path.
const AdminRoute = ({ children }) => {
  const { userInfo } = useAuth();
  const location = useLocation();

  if (!userInfo) return <Navigate to="/login" replace state={{ from: location }} />;
  if (userInfo.role !== "admin") return <Navigate to="/" replace />;

  return children;
};

export default AdminRoute;
