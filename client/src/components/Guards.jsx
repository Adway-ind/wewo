import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AppContext';
import { Loading } from './ui';

export function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Loading />;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  return children;
}

export function RequireStaff({ children }) {
  const { user, ready, isStaff } = useAuth();
  const location = useLocation();
  if (!ready) return <Loading />;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  if (!isStaff) return <Navigate to="/" replace />;
  return children;
}
