import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api, setUnauthorizedHandler } from '../api/client';
import { tokenStorage } from '../api/tokenStorage';
import type { LoginResponse, Role, UserInfo } from '../api/types';
import type { PermissionKey } from './permissions';
import { roleIncludes } from './roles';

/** Entry of the side menu as sent by `GET /api/me` (already filtered for the caller's role). */
export interface NavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  apexPage: number;
  activePaths: string[];
  requiredRole: Role;
  children: NavItem[];
}

/** `GET /api/me`: the user plus what the UI may show. */
export interface Me extends UserInfo {
  /** employee linked to the user, if any */
  employee?: { employeeId: number; firstName: string | null; lastName: string } | null;
  navigation: NavItem[];
  permissions: Partial<Record<PermissionKey, boolean>>;
}

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous';

export interface AuthContextValue {
  status: AuthStatus;
  user: UserInfo | null;
  navigation: NavItem[];
  /** true when the session ended because the API answered 401 */
  sessionExpired: boolean;
  login(username: string, password: string): Promise<void>;
  logout(): void;
  /** Permission of the matrix (DISCOVERY 5.3) for the current user. */
  can(permission: PermissionKey): boolean;
  /** Role check with the hierarchy ADMIN > MANAGER > EMPLOYEE. */
  hasRole(role: Role): boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [me, setMe] = useState<Me | null>(null);
  const [status, setStatus] = useState<AuthStatus>(() => (tokenStorage.get() ? 'loading' : 'anonymous'));
  const [sessionExpired, setSessionExpired] = useState(false);

  const clearSession = useCallback(
    (expired: boolean) => {
      tokenStorage.clear();
      setMe(null);
      setStatus('anonymous');
      setSessionExpired(expired);
      queryClient.clear();
    },
    [queryClient],
  );

  useEffect(() => {
    setUnauthorizedHandler(() => clearSession(true));
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  // Restore the session of a stored token.
  useEffect(() => {
    if (!tokenStorage.get()) return;
    let cancelled = false;
    api
      .get<Me>('/me')
      .then((loaded) => {
        if (cancelled) return;
        setMe(loaded);
        setStatus('authenticated');
      })
      .catch(() => {
        if (!cancelled) clearSession(false);
      });
    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  const login = useCallback(
    async (username: string, password: string) => {
      const response = await api.post<LoginResponse>('/auth/login', { username, password }, { auth: false });
      tokenStorage.set(response.token);
      try {
        const loaded = await api.get<Me>('/me');
        queryClient.clear();
        setMe(loaded);
        setSessionExpired(false);
        setStatus('authenticated');
      } catch (error) {
        clearSession(false);
        throw error;
      }
    },
    [clearSession, queryClient],
  );

  const logout = useCallback(() => clearSession(false), [clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user: me ? { userId: me.userId, username: me.username, role: me.role, roles: me.roles } : null,
      navigation: me?.navigation ?? [],
      sessionExpired,
      login,
      logout,
      can: (permission) => me?.permissions?.[permission] === true,
      hasRole: (role) => roleIncludes(me?.role, role),
    }),
    [status, me, sessionExpired, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}
