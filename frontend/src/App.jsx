import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import SlotsPage from './pages/SlotsPage.jsx';
import ThankYouPage from './pages/ThankYouPage.jsx';
import AdminLoginPage from './pages/AdminLoginPage.jsx';
import AdminUsersPage from './pages/AdminUsersPage.jsx';

function isAuthenticated() {
  return Boolean(localStorage.getItem('authToken'));
}

function PrivateRoute({ children }) {
  return isAuthenticated() ? children : <Navigate to="/login" replace />;
}

function isAdminAuthenticated() {
  return Boolean(localStorage.getItem('adminToken'));
}

function AdminRoute({ children }) {
  return isAdminAuthenticated() ? children : <Navigate to="/admin/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot" element={<ForgotPasswordPage />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <DashboardPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/slots/:site"
        element={
          <PrivateRoute>
            <SlotsPage />
          </PrivateRoute>
        }
      />
      <Route path="/thank-you" element={<ThankYouPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminUsersPage />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <AdminRoute>
            <AdminUsersPage />
          </AdminRoute>
        }
      />
      <Route
        path="*"
        element={<Navigate to={isAdminAuthenticated() ? '/admin' : (isAuthenticated() ? '/' : '/login')} replace />}
      />
    </Routes>
  );
}


