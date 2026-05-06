import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import { authApi, configureAuthHandlers } from '../../shared/api';
import type { AuthState, AuthUser, UserRole } from '../../shared/types/auth';
import type { BackendUser } from '../../shared/types/backend';

interface LoginInput {
  email: string;
  password: string;
}

interface AuthContextValue extends AuthState {
  login: (input: LoginInput) => Promise<AuthUser>;
  logout: () => void;
  hasRole: (roles: UserRole[]) => boolean;
  isReady: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [state, setState] = useState<AuthState>({ token: null, user: null });
  const [isReady, setIsReady] = useState(false);
  const stateRef = useRef<AuthState>({ token: null, user: null });

  const toAuthUser = useCallback(
    (user: BackendUser): AuthUser => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      client_id: user.client_id,
      is_active: user.is_active,
      is_verified: user.is_verified,
    }),
    [],
  );

  const clearAuthState = useCallback(() => {
    const clearedState: AuthState = { token: null, user: null };
    stateRef.current = clearedState;
    setState(clearedState);
  }, []);

  const persistState = useCallback((nextState: AuthState) => {
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  useEffect(() => {
    configureAuthHandlers({
      getAccessToken: () => stateRef.current.token,
      onTokenRefreshed: (token) => {
        const nextState: AuthState = {
          ...stateRef.current,
          token,
        };
        persistState(nextState);
      },
      onRefreshFailure: () => {
        clearAuthState();
      },
    });
  }, [clearAuthState, persistState]);

  useEffect(() => {
    const hydrateAuth = async () => {
      try {
        const refreshed = await authApi.refresh();
        const me = await authApi.me(refreshed.token);
        const nextState: AuthState = {
          token: refreshed.token,
          user: toAuthUser(me.user),
        };
        persistState(nextState);
      } catch {
        clearAuthState();
      } finally {
        setIsReady(true);
      }
    };

    void hydrateAuth();
  }, [clearAuthState, persistState, toAuthUser]);

  const login = useCallback(
    async ({ email, password }: LoginInput) => {
      if (!email || !password) {
        throw new Error('Email and password are required');
      }

      const result = await authApi.login({ email, password });
      const nextState: AuthState = {
        token: result.token,
        user: toAuthUser(result.user),
      };
      persistState(nextState);
      return nextState.user as AuthUser;
    },
    [persistState, toAuthUser],
  );

  const logout = useCallback(() => {
    void authApi.logout().catch(() => undefined);
    clearAuthState();
  }, [clearAuthState]);

  const hasRole = useCallback(
    (roles: UserRole[]) => {
      if (!state.user) return false;
      return roles.includes(state.user.role);
    },
    [state.user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      token: state.token,
      user: state.user,
      login,
      logout,
      hasRole,
      isReady,
    }),
    [state, login, logout, hasRole, isReady],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
