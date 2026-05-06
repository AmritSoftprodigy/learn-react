import { Navigate } from 'react-router-dom';
import { useAuth } from '../providers/AuthProvider';

export const AppHomeRedirect = () => {
  const { isReady, token, user } = useAuth();

  if (!isReady) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-slate-600">Loading...</div>;
  }

  if (!token || !user) {
    return <Navigate to="/app/login" replace />;
  }

  if (user.role === 'owner') {
    return <Navigate to="/owner" replace />;
  }
  if (user.role === 'admin') {
    return <Navigate to="/client" replace />;
  }
  return <Navigate to="/workspace" replace />;
};
