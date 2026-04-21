import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuthSession from '../hooks/useSession';

const ProtectedRouteGuard = ({ children, roles = [] }) => {
  const { isAuthenticated, currentUser, isVerifying } = useAuthSession();

  if (isVerifying) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!isAuthenticated) return <Navigate to="/signin" replace />;
  if (roles.length > 0 && !roles.includes(currentUser?.role)) return <Navigate to="/" replace />;

  return children;
};

export default ProtectedRouteGuard;
