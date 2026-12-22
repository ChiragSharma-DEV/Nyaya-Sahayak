import { AppRouter } from '@app/routes/AppRouter';

import { GlobalErrorBoundary } from '@shared/components/feedback/GlobalErrorBoundary';
import { ToastProvider } from '../components/ui';

export const App = (): JSX.Element => {
  return (
    <GlobalErrorBoundary>
      <ToastProvider>
        <AppRouter />
      </ToastProvider>
    </GlobalErrorBoundary>
  );
};