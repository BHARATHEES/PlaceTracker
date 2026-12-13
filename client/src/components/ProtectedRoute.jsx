import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import LoadingSpinner from './LoadingSpinner.jsx';

function dashboardForRole(role) {
  return role === 'admin' ? '/admin/dashboard' : '/student/dashboard';
}

/**
 * Guards a route subtree.
 * - loading session  -> spinner
 * - no session       -> /login (returning to the attempted page after login)
 * - wrong role       -> the user's own dashboard
 */
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <LoadingSpinner />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to={dashboardForRole(user.role)} replace />;
  }

  return <Outlet />;
}
