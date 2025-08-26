import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children, requireAuth = true, requireAdmin = false, requireUser = false }) {
  const { isAuthenticated, isAdmin, isUser, loading } = useAuth();
  const location = useLocation();

  // Show loading while checking authentication
  if (loading) {
    return (
      <div className="page-container">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          minHeight: '60vh' 
        }}>
          <div className="loading-spinner">Loading...</div>
        </div>
      </div>
    );
  }

  // If authentication is required but user is not authenticated
  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If admin access is required but user is not admin
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  // If user access is required but user is not a regular user
  if (requireUser && !isUser) {
    return <Navigate to="/" replace />;
  }

  // If user is authenticated but trying to access auth pages
  if (isAuthenticated && (location.pathname === '/login' || location.pathname === '/register' || location.pathname === '/admin-login' || location.pathname === '/admin-setup')) {
    if (isAdmin) {
      return <Navigate to="/admin" replace />;
    } else {
      return <Navigate to="/" replace />;
    }
  }

  return children;
}

export default ProtectedRoute;
