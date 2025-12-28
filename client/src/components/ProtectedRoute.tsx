import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

interface ProtectedRouteProps {
  children: ReactNode;
  requireDriver?: boolean;
  requirePassenger?: boolean;
  requireAdmin?: boolean;
}

const ProtectedRoute = ({ 
  children, 
  requireDriver, 
  requirePassenger, 
  requireAdmin 
}: ProtectedRouteProps) => {
  const { isAuthenticated, isDriver, isPassenger, isAdmin, user, loading } = useAuth();

  // Debug logging
  console.log('ProtectedRoute Check:', {
    loading,
    isAuthenticated,
    userRole: user?.role,
    requireDriver,
    requirePassenger,
    requireAdmin,
    willRedirect: !isAuthenticated || (requireDriver && !isDriver) || (requirePassenger && !isPassenger) || (requireAdmin && !isAdmin)
  });

  // Show loading spinner while checking authentication
  if (loading) {
    console.log('ProtectedRoute: Still loading authentication state');
    return <LoadingSpinner fullscreen />;
  }

  if (!isAuthenticated) {
    console.log('ProtectedRoute: User not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  if (requireDriver && !isDriver) {
    console.log('ProtectedRoute: Driver required but user is not driver, redirecting');
    return <Navigate 
      to={user?.role === 'passenger' ? '/passenger/dashboard' : user?.role === 'admin' ? '/admin/dashboard' : '/login'} 
      replace 
    />;
  }

  if (requirePassenger && !isPassenger) {
    console.log('ProtectedRoute: Passenger required but user is not passenger, redirecting');
    return <Navigate 
      to={user?.role === 'driver' ? '/driver/dashboard' : user?.role === 'admin' ? '/admin/dashboard' : '/login'} 
      replace 
    />;
  }

  if (requireAdmin && !isAdmin) {
    console.log('ProtectedRoute: Admin required but user is not admin, redirecting');
    return <Navigate 
      to={user?.role === 'driver' ? '/driver/dashboard' : '/passenger/dashboard'} 
      replace 
    />;
  }

  console.log('ProtectedRoute: Access granted');
  return <>{children}</>;
};

export default ProtectedRoute;
