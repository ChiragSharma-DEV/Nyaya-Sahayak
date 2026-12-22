import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: 1000 * 60 * 30, // 30 minutes cache
      staleTime: 1000 * 60 * 5, // 5 minutes stale time
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      retry: 2, // Retry failed requests twice
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000)
    },
    mutations: {
      retry: 1
    }
  }
});