import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/auth.js';
import { Waiting } from './ui.jsx';

export default function PrivateRoute() {
  const { token, user, error } = useAuth();
  const { pathname, search } = useLocation();

  if (!token) return <Navigate replace to={`/login?to=${encodeURIComponent(pathname + search)}`} />;
  if (!user) {
    return (
      <div className="mx-auto max-w-md p-6">
        <Waiting error={error} />
      </div>
    );
  }
  return <Outlet />;
}
