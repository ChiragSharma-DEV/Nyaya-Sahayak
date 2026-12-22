import type { AuthTokens } from '@features/auth/types/auth.types';

type StorageMode = 'local' | 'session';

const STORAGE_MODE_KEY = 'nyaya.auth.storage_mode';
const TOKENS_KEY = 'nyaya.auth.tokens';

let memoryTokens: AuthTokens | null = null;
let memoryMode: StorageMode | null = null;

const isBrowser = (): boolean => typeof window !== 'undefined';

const getStorage = (mode: StorageMode): Storage | null => {
  if (!isBrowser()) {
    return null;
  }

  return mode === 'local' ? window.localStorage : window.sessionStorage;
};

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null;
};

const isAuthTokens = (value: unknown): value is AuthTokens => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.accessToken === 'string' &&
    typeof value.refreshToken === 'string' &&
    value.tokenType === 'Bearer' &&
    typeof value.expiresAt === 'string'
  );
};

const parseTokens = (value: string | null): AuthTokens | null => {
  if (!value) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(value);
    return isAuthTokens(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const readFromStorage = (mode: StorageMode): AuthTokens | null => {
  const storage = getStorage(mode);
  if (!storage) {
    return null;
  }

  return parseTokens(storage.getItem(TOKENS_KEY));
};

const removeFromAllStorages = (): void => {
  const localStorageRef = getStorage('local');
  const sessionStorageRef = getStorage('session');

  localStorageRef?.removeItem(TOKENS_KEY);
  localStorageRef?.removeItem(STORAGE_MODE_KEY);

  sessionStorageRef?.removeItem(TOKENS_KEY);
  sessionStorageRef?.removeItem(STORAGE_MODE_KEY);
};

export const tokenStorage = {
  getMode: (): StorageMode | null => {
    if (memoryMode) {
      return memoryMode;
    }

    const localMode = getStorage('local')?.getItem(STORAGE_MODE_KEY);
    if (localMode === 'local' || localMode === 'session') {
      memoryMode = localMode;
      return localMode;
    }

    const sessionMode = getStorage('session')?.getItem(STORAGE_MODE_KEY);
    if (sessionMode === 'local' || sessionMode === 'session') {
      memoryMode = sessionMode;
      return sessionMode;
    }

    return null;
  },

  getTokens: (): AuthTokens | null => {
    if (memoryTokens) {
      return memoryTokens;
    }

    const mode = tokenStorage.getMode();
    if (!mode) {
      return null;
    }

    const persistedTokens = readFromStorage(mode);
    if (!persistedTokens) {
      return null;
    }

    memoryTokens = persistedTokens;
    return persistedTokens;
  },

  getAccessToken: (): string | null => {
    // Prefer Cognito tokens if present (Amplify/SSO flow)
    if (typeof window !== 'undefined') {
      const cognitoKeys = Object.keys(localStorage).filter(k => k.includes('CognitoIdentityServiceProvider'));
      const tokenKey = cognitoKeys.find(k => k.includes('accessToken'));
      if (tokenKey) {
        return localStorage.getItem(tokenKey);
      }
    }
    // Fallback to our own storage
    return tokenStorage.getTokens()?.accessToken ?? null;
  },

  setTokens: (tokens: AuthTokens, mode: StorageMode): void => {
    memoryTokens = tokens;
    memoryMode = mode;

    removeFromAllStorages();

    const storage = getStorage(mode);
    if (!storage) {
      return;
    }

    storage.setItem(STORAGE_MODE_KEY, mode);
    storage.setItem(TOKENS_KEY, JSON.stringify(tokens));
  },

  clear: (): void => {
    memoryTokens = null;
    memoryMode = null;
    removeFromAllStorages();
  }
};

export type { StorageMode };
