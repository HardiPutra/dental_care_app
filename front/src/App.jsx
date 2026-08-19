import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import Settings from "./pages/Settings";
import Staff from "./pages/Staff";
import Layout from "./components/Layout";
import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";
import OfflineBanner from "./components/OfflineBanner";

function App() {
  return (
    <>
      <OfflineBanner />
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="*" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/patients"
            element={
              <ProtectedRoute>
                <Layout>
                  <Patients />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Layout>
                  <Settings />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Kelola Staff — hanya admin */}
          <Route
            path="/staff"
            element={
              <AdminRoute>
                <Layout>
                  <Staff />
                </Layout>
              </AdminRoute>
            }
          />
        </Routes>
      </Router>
    </>
  );
}

export default App;
