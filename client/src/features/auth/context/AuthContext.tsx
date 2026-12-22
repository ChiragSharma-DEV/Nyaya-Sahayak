import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';


import { authService, AuthServiceError } from '@features/auth/services/authService';
import { cognitoClient } from '@features/auth/services/cognitoClient';
import { tokenStorage, type StorageMode } from '@features/auth/services/tokenStorage';
import { decodeJwtPayload } from '@features/auth/utils/jwt';
import { mapCognitoGroupsToRole } from '@features/auth/utils/cognitoGroupsRoleMapping';
import type {
  AuthTokens,
  LoginRequest,
  RegisterRequest,
  User
} from '@features/auth/types/auth.types';
import { Role } from '@features/auth/types/auth.types';

import { configureApiClientAuth } from '@shared/api/axios';

import type { PropsWithChildren } from 'react';

export interface AuthContextValue {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginRequest) => Promise<void>;
  register: (payload: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
}

const REFRESH_SKEW_MS = 60_000;

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: PropsWithChildren): JSX.Element => {
  const [user, setUser] = useState<User | null>(null);
  const [tokens, setTokens] = useState<AuthTokens | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshTimerRef = useRef<number | null>(null);
  const refreshAccessTokenRef = useRef<() => Promise<string | null>>(async () => null);

  const clearRefreshTimer = useCallback((): void => {
    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
  }, []);

  const clearSessionState = useCallback((): void => {
    clearRefreshTimer();
    setUser(null);
    setTokens(null);
    tokenStorage.clear();
  }, [clearRefreshTimer]);

  const scheduleTokenRefresh = useCallback(
    (nextTokens: AuthTokens): void => {
      clearRefreshTimer();

      const expiresAtMs = Date.parse(nextTokens.expiresAt);
      if (Number.isNaN(expiresAtMs)) {
        return;
      }

      const refreshInMs = Math.max(expiresAtMs - Date.now() - REFRESH_SKEW_MS, 0);

      refreshTimerRef.current = window.setTimeout(() => {
        void (async () => {
          await refreshAccessTokenRef.current();
        })();
      }, refreshInMs);
    },
    [clearRefreshTimer]
  );

  const refreshAccessToken = useCallback(async (): Promise<string | null> => {
    if (cognitoClient.isEnabled()) {
      const refreshedTokens = await cognitoClient.refreshTokens();

      if (!refreshedTokens) {
        clearSessionState();
        return null;
      }

      setTokens(refreshedTokens);
      scheduleTokenRefresh(refreshedTokens);
      return refreshedTokens.accessToken;
    }

    const storedTokens = tokenStorage.getTokens();

    if (!storedTokens?.refreshToken) {
      clearSessionState();
      return null;
    }

    try {
      const refreshedTokens = await authService.refreshToken(storedTokens.refreshToken);
      const mode = tokenStorage.getMode() ?? 'session';
      tokenStorage.setTokens(refreshedTokens, mode);
      setTokens(refreshedTokens);
      scheduleTokenRefresh(refreshedTokens);
      return refreshedTokens.accessToken;
    } catch {
      clearSessionState();
      return null;
    }
  }, [clearSessionState, scheduleTokenRefresh]);

  useEffect(() => {
    refreshAccessTokenRef.current = refreshAccessToken;
  }, [refreshAccessToken]);

  useEffect(() => {
    configureApiClientAuth({
      getAccessToken: () =>
        tokens?.accessToken ??
        ((tokens as any)?.idToken as string | undefined) ??
        tokenStorage.getAccessToken(),
      refreshAccessToken,
      onAuthFailure: clearSessionState
    });
  }, [clearSessionState, refreshAccessToken, tokens]);

  const hydrateSession = useCallback(async (): Promise<void> => {
    if (cognitoClient.isEnabled()) {
      const cognitoTokens = await cognitoClient.getTokens();

      if (cognitoTokens) {
        setTokens(cognitoTokens);
        scheduleTokenRefresh(cognitoTokens);

        const payload = decodeJwtPayload<{ sub?: string; email?: string; given_name?: string; family_name?: string; 'cognito:groups'?: string[] }>(
          cognitoTokens.idToken || cognitoTokens.accessToken
        );

        const roleValue = mapCognitoGroupsToRole(payload?.['cognito:groups']);
        setUser({
          id: payload?.sub ?? 'cognito-user',
          email: payload?.email ?? '',
          firstName: payload?.given_name ?? '',
          lastName: payload?.family_name ?? '',
          role: roleValue
        });
      }
    } else {
      const persistedTokens = tokenStorage.getTokens();

      if (persistedTokens) {
        setTokens(persistedTokens);
        scheduleTokenRefresh(persistedTokens);
      }
    }

    try {
      if (cognitoClient.isEnabled()) {
        return;
      }
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
    } catch (error: unknown) {
      if (error instanceof AuthServiceError && error.status === 401) {
        const refreshedAccessToken = await refreshAccessToken();

        if (refreshedAccessToken) {
          try {
            const currentUser = await authService.getCurrentUser();
            setUser(currentUser);
          } catch {
            clearSessionState();
          }
        } else {
          clearSessionState();
        }
      } else {
        clearSessionState();
      }
    } finally {
      setIsLoading(false);
    }
  }, [clearSessionState, refreshAccessToken, scheduleTokenRefresh]);

  useEffect(() => {
    void hydrateSession();

    return () => {
      clearRefreshTimer();
    };
  }, [clearRefreshTimer, hydrateSession]);

  const applySession = useCallback(
    (nextUser: User, nextTokens: AuthTokens, mode: StorageMode): void => {
      if (!cognitoClient.isEnabled()) {
        tokenStorage.setTokens(nextTokens, mode);
      }

      setTokens(nextTokens);
      setUser(nextUser);
      scheduleTokenRefresh(nextTokens);
    },
    [scheduleTokenRefresh]
  );

  const login = useCallback(
    async (payload: LoginRequest): Promise<void> => {
      setIsLoading(true);

      try {
        if (cognitoClient.isEnabled()) {
          const tokens = await cognitoClient.signIn(payload.email, payload.password);
          const jwtPayload = decodeJwtPayload<{ sub?: string; email?: string; given_name?: string; family_name?: string; 'cognito:groups'?: string[] }>(
            tokens.idToken || tokens.accessToken
          );
          const roleValue = mapCognitoGroupsToRole(jwtPayload?.['cognito:groups']);
          const currentUser: User = {
            id: jwtPayload?.sub ?? 'cognito-user',
            email: jwtPayload?.email ?? payload.email,
            firstName: jwtPayload?.given_name ?? '',
            lastName: jwtPayload?.family_name ?? '',
            role: roleValue
          };
          const mode: StorageMode = payload.rememberMe ? 'local' : 'session';
          applySession(currentUser, tokens, mode);
        } else {
          const authPayload = await authService.login(payload);
          const mode: StorageMode = payload.rememberMe ? 'local' : 'session';
          applySession(authPayload.user, authPayload.tokens, mode);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [applySession]
  );

  const register = useCallback(
    async (payload: RegisterRequest): Promise<void> => {
      setIsLoading(true);

      try {
        const authPayload = await authService.register(payload);
        applySession(authPayload.user, authPayload.tokens, 'session');
      } finally {
        setIsLoading(false);
      }
    },
    [applySession]
  );

  const logout = useCallback(async (): Promise<void> => {
    setIsLoading(true);

    try {
      if (cognitoClient.isEnabled()) {
        await cognitoClient.signOut();
      } else {
        await authService.logout();
      }
    } finally {
      clearSessionState();
      setIsLoading(false);
    }
  }, [clearSessionState]);

  const contextValue = useMemo(
    () => ({
      user,
      tokens,
      isAuthenticated: Boolean(user && tokens),
      isLoading,
      login,
      register,
      logout
    }),
    [isLoading, login, logout, register, tokens, user]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export const useAuthContext = (): AuthContextValue => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider.');
  }

  return context;
};
