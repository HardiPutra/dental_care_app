import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
  // Ambil data user dari localStorage
  const user = localStorage.getItem("user");

  // Jika tidak ada user, arahkan ke halaman login
  if (!user) {
    return <Navigate to="/" replace />;
  }

  // Jika user ada, tampilkan halaman yang diminta
  return children;
}

export default ProtectedRoute;
