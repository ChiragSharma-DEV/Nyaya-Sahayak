const isClientEnvironment = typeof window !== 'undefined';

export const storage = {
  get: (key: string): string | null => {
    if (!isClientEnvironment) {
      return null;
    }

    return window.localStorage.getItem(key);
  },
  set: (key: string, value: string): void => {
    if (!isClientEnvironment) {
      return;
    }

    window.localStorage.setItem(key, value);
  },
  remove: (key: string): void => {
    if (!isClientEnvironment) {
      return;
    }

    window.localStorage.removeItem(key);
  }
};
