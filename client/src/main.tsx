import React from 'react';
import ReactDOM from 'react-dom/client';

import { App } from '@app/App';
import { configureAmplify } from '@app/config/amplify';
import { env } from '@app/config/env';
import { AppProviders } from '@app/providers/AppProviders';
import { GlobalErrorBoundary } from '@shared/components/error';

import '@styles/global.css';

// Register service worker for PWA offline support
import { registerSW } from 'virtual:pwa-register';

registerSW({
  onNeedRefresh() {
    console.log('New content available, please refresh.');
  },
  onOfflineReady() {
    console.log('App is ready to work offline.');
  },
});

const enableMocking = async (): Promise<void> => {
  if (!import.meta.env.DEV || !env.ENABLE_MSW) {
    return;
  }

  try {
    const { worker } = await import('@mocks/browser');
    await worker.start({
      onUnhandledRequest: 'bypass'
    });
  } catch (error) {
    if (import.meta.env.DEV) {

      console.warn('MSW failed to initialize. Run `npm run msw:init` if needed.', error);
    }
  }
};

const bootstrap = async (): Promise<void> => {
  configureAmplify();
  await enableMocking();

  const rootElement = document.getElementById('root');
  if (!rootElement) {
    throw new Error('Root element #root was not found.');
  }

  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <GlobalErrorBoundary>
        <AppProviders>
          <App />
        </AppProviders>
      </GlobalErrorBoundary>
    </React.StrictMode>
  );
};

void bootstrap();
