import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSession } from '@/features/auth/session';

/** Admin routes need a session; otherwise go to /login and come back afterwards. */
export function RequireAdmin() {
  const { signedIn } = useSession();
  const loc = useLocation();
  if (!signedIn) return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />;
  return <Outlet />;
}
