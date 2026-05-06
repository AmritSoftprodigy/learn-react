import { Navigate, Outlet } from 'react-router-dom';
import type { UserRole } from '../../shared/types/auth';
import { useAuth } from '../providers/AuthProvider';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
}

export const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
  const { token, user, isReady } = useAuth();

  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-600">
        Loading session...
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/app/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getDefaultRoute(user.role)} replace />;
  }

  return <Outlet />;
};

const getDefaultRoute = (role: UserRole): string => {
  if (role === 'owner') return '/owner';
  if (role === 'admin') return '/client';
  return '/workspace';
};
