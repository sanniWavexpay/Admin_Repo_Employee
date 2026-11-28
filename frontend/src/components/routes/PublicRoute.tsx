import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '../../store';

/**
 * Enterprise PublicRoute / GuestRoute Guard:
 * Prevents authenticated users from seeing the login screen again.
 * If already logged in, automatically redirects to their respective dashboard.
 */
const PublicRoute: React.FC = () => {
  const { isAuthenticated, token, user } = useAppSelector((state) => state.auth);
  const storedToken = localStorage.getItem('worksync_token');

  const isFullyAuthenticated = Boolean(isAuthenticated && token && user && storedToken);

  if (isFullyAuthenticated && user) {
    if (user.role === 'employee') {
      return <Navigate to="/portal/dashboard" replace />;
    }
    return <Navigate to="/app/dashboard" replace />;
  }

  return <Outlet />;
};

export default PublicRoute;

