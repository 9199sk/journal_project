import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Alert } from '../ui/Alert.jsx';
import { Spinner } from '../ui/Spinner.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export const ProtectedRoute = ({ allowedRoles = [] }) => {
  const { user, isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Spinner label="Verifying administrator session..." size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20">
        <Alert variant="error" title="Access Denied (403)">
          Your account ({user?.role}) does not have permission to access the Admin Dashboard.
        </Alert>
      </div>
    );
  }

  return <Outlet />;
};
