import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { authLogin, authLogout, authRefresh, isPraxsuiteAuthConfigured, type AuthResponse } from '../lib/praxsuite';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  roles: string[];
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isReadOnly: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (role: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const TOKEN_KEY = 'crmpro_token';
const USER_KEY = 'crmpro_user';
const REFRESH_KEY = 'crmpro_refresh';

const DEMO_USERS = [
  {
    password: 'CrmPro2026!',
    user: {
      id: 'demo-admin',
      email: 'admin@crmpro.demo',
      firstName: 'Admin',
      lastName: 'User',
      username: 'admin',
      roles: ['admin'],
    },
  },
  {
    password: 'CrmPro2026!',
    user: {
      id: 'demo-sales',
      email: 'carlos@crmpro.demo',
      firstName: 'Carlos',
      lastName: 'Mendoza',
      username: 'carlos',
      roles: ['sales_agent'],
    },
  },
  {
    password: 'CrmPro2026!',
    user: {
      id: 'demo-viewer',
      email: 'viewer@crmpro.demo',
      firstName: 'Demo',
      lastName: 'Viewer',
      username: 'viewer',
      roles: ['viewer'],
    },
  },
] as const;

function loadSession(): { token: string | null; user: User | null; refreshToken: string | null } {
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const raw = sessionStorage.getItem(USER_KEY);
    const refreshToken = sessionStorage.getItem(REFRESH_KEY);
    if (token && raw) {
      return { token, user: JSON.parse(raw) as User, refreshToken };
    }
  } catch {
    // ignore session parsing issues
  }

  return { token: null, user: null, refreshToken: null };
}

function persistSession(token: string, user: User, refreshToken: string | null): void {
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  if (refreshToken) {
    sessionStorage.setItem(REFRESH_KEY, refreshToken);
  } else {
    sessionStorage.removeItem(REFRESH_KEY);
  }
}

function clearSession(): void {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
}

function tryDemoLogin(email: string, password: string): User | null {
  const match = DEMO_USERS.find((entry) => entry.user.email.toLowerCase() === email.toLowerCase() && entry.password === password);
  return match ? { ...match.user, roles: [...match.user.roles] } : null;
}

function normalizeRemoteUser(response: AuthResponse): User {
  return {
    id: response.data.user.id,
    email: response.data.user.email,
    firstName: response.data.user.firstName,
    lastName: response.data.user.lastName,
    username: response.data.user.username,
    roles: response.data.user.roles ?? [],
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(loadSession);

  const login = useCallback(async (email: string, password: string) => {
    const demoUser = tryDemoLogin(email, password);

    if (isPraxsuiteAuthConfigured()) {
      try {
        const res = await authLogin(email, password);
        if (!res.isSuccess || !res.data) {
          throw new Error(res.message || 'Login failed');
        }

        const user = normalizeRemoteUser(res);
        persistSession(res.data.accessToken, user, res.data.refreshToken);
        setSession({ token: res.data.accessToken, user, refreshToken: res.data.refreshToken });
        return;
      } catch (error) {
        if (!demoUser) {
          throw error;
        }
      }
    }

    if (!demoUser) {
      throw new Error('Use one of the demo credentials shown below.');
    }

    const demoToken = `demo-token:${demoUser.id}`;
    persistSession(demoToken, demoUser, null);
    setSession({ token: demoToken, user: demoUser, refreshToken: null });
  }, []);

  const logout = useCallback(async () => {
    if (session.token && !session.token.startsWith('demo-token:')) {
      try {
        await authLogout(session.token);
      } catch {
        // ignore remote logout failures
      }
    }

    clearSession();
    setSession({ token: null, user: null, refreshToken: null });
  }, [session.token]);

  useEffect(() => {
    if (!session.refreshToken || !isPraxsuiteAuthConfigured()) {
      return;
    }

    const timer = setInterval(async () => {
      try {
        const res = await authRefresh(session.refreshToken as string);
        if (res.isSuccess && res.data) {
          const nextUser = normalizeRemoteUser(res);
          persistSession(res.data.accessToken, nextUser, res.data.refreshToken);
          setSession({ token: res.data.accessToken, user: nextUser, refreshToken: res.data.refreshToken });
        }
      } catch {
        // allow the current session to expire naturally
      }
    }, 12 * 60 * 1000);

    return () => clearInterval(timer);
  }, [session.refreshToken]);

  const hasRole = useCallback((role: string) => session.user?.roles.includes(role) ?? false, [session.user]);

  const isReadOnly = session.user != null && !hasRole('admin') && !hasRole('sales_agent');

  const value: AuthContextValue = {
    user: session.user,
    token: session.token,
    isAuthenticated: session.user != null,
    isReadOnly,
    login,
    logout,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be inside AuthProvider');
  }
  return ctx;
}
