import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function ProtectedRoute({ children, requiredRole = null }) {
  const { currentUser, loading } = useAuth();
  const location = useLocation();

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // If not logged in, redirect to login page with return URL
  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // If role is required, check if user has the required role
  if (requiredRole) {
    // For admin routes
    if (requiredRole === 'admin' && currentUser.role !== 'admin') {
      return <Navigate to="/unauthorized" replace />;
    }
    
    // For staff routes (accessible by both staff and admin)
    if (requiredRole === 'staff' && !['staff', 'admin'].includes(currentUser.role)) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  // If all checks pass, render the protected component
  return children;
}

export default ProtectedRoute;