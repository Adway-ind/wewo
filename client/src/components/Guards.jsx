import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AppContext';
import { Loading } from './ui';

export function RequireStaff({ children }) {
  const { user, ready, isStaff } = useAuth();
  const location = useLocation();
  if (!ready) return <Loading />;
  if (!user || !isStaff) return <Navigate to={`/admin/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  return children;
}
