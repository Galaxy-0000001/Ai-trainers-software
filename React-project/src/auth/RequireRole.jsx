import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { homePathFor } from './homePath';
import Loader from '../components/ui/Loader';

/** Renders child routes only for the given role; otherwise redirects. */
export default function RequireRole({ role }) {
  const { user, checking } = useAuth();

  if (checking) return <Loader fullPage />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={homePathFor(user)} replace />;

  return <Outlet />;
}
