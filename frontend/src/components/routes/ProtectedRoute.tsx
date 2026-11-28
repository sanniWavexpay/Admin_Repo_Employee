import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '../../store';
import { UserRole } from '../../store/slices/authSlice';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

/**
 * Enterprise ProtectedRoute Guard:
 * 1. Blocks unauthenticated users from entering protected pages
 * 2. Immediately bounces unauthorized users to /auth/signin with replace: true
 *    (preventing browser "Back" button from navigating back to protected pages)
 * 3. Enforces Role-Based Access Control (RBAC)
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const location = useLocation();
  const { isAuthenticated, token, user } = useAppSelector((state) => state.auth);
  const storedToken = localStorage.getItem('worksync_token');

  // Strict Authentication Check: Must have Redux state & localStorage token
  const isFullyAuthenticated = Boolean(isAuthenticated && token && user && storedToken);

  if (!isFullyAuthenticated) {
    // Redirect unauthenticated user with replace: true so history cannot go back
    return <Navigate to="/auth/signin" state={{ from: location }} replace />;
  }

  // Role-Based Authorization Check
  if (allowedRoles && allowedRoles.length > 0 && user) {
    const isRoleAllowed = allowedRoles.includes(user.role);

    if (!isRoleAllowed) {
      // If employee attempts to view administrative routes, redirect to portal
      if (user.role === 'employee') {
        return <Navigate to="/portal/dashboard" replace />;
      }
      // If admin attempts to view unauthorized role route, redirect to admin dashboard
      return <Navigate to="/app/dashboard" replace />;
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;

