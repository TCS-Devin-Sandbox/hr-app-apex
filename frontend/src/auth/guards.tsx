import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import type { Role } from '../api/types';
import { LoadingState } from '../components/LoadingState';
import { ForbiddenPage } from '../app/ForbiddenPage';
import { useAuth } from './AuthContext';
import type { PermissionKey } from './permissions';

/** Layout route: everything below needs a login; otherwise redirect to /login and come back afterwards. */
export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <LoadingState label="Loading session" />;
  if (status === 'anonymous') return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

interface RequireRoleProps {
  role: Role;
  /** rendered instead of the route element; default: the 403 page */
  fallback?: ReactNode;
  children?: ReactNode;
}

/** Route guard by role (hierarchy applies). Wrap a route element, or use it as a layout route. */
export function RequireRole({ role, fallback, children }: RequireRoleProps) {
  const { hasRole } = useAuth();
  if (!hasRole(role)) return <>{fallback ?? <ForbiddenPage />}</>;
  return <>{children ?? <Outlet />}</>;
}

interface CanProps {
  permission?: PermissionKey;
  role?: Role;
  fallback?: ReactNode;
  children: ReactNode;
}

/** Hides buttons and other UI the current user may not use: `<Can permission="tasks.administer">`. */
export function Can({ permission, role, fallback = null, children }: CanProps) {
  const { can, hasRole } = useAuth();
  const allowed = (permission ? can(permission) : true) && (role ? hasRole(role) : true);
  return <>{allowed ? children : fallback}</>;
}
