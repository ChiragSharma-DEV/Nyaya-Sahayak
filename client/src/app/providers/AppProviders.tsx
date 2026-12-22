
import { QueryProvider } from '@app/providers/QueryProvider';
import { AppThemeProvider } from '@app/providers/ThemeProvider';
import { ToastProvider } from '@app/providers/ToastProvider';

import { AuthProvider } from '@features/auth/context/AuthContext';

import type { PropsWithChildren } from 'react';

export const AppProviders = ({ children }: PropsWithChildren): JSX.Element => {
  return (
    <QueryProvider>
      <AppThemeProvider>
        <ToastProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastProvider>
      </AppThemeProvider>
    </QueryProvider>
  );
};
