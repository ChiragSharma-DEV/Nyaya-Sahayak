
import { QueryClientProvider } from '@tanstack/react-query';

import { queryClient } from '@shared/lib/queryClient';

import type { PropsWithChildren } from 'react';

export const QueryProvider = ({ children }: PropsWithChildren): JSX.Element => {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
};