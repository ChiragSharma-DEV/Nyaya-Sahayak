import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

import type { PropsWithChildren, SyntheticEvent } from 'react';

export type ToastSeverity = 'success' | 'error' | 'warning' | 'info';

interface ToastOptions {
  autoHideDurationMs?: number;
  severity?: ToastSeverity;
}

interface ToastState {
  id: number;
  message: string;
  options: Required<ToastOptions>;
}

interface ToastContextValue {
  showToast: (message: string, options?: ToastOptions) => void;
}

const defaultOptions: Required<ToastOptions> = {
  autoHideDurationMs: 4500,
  severity: 'info'
};

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider = ({ children }: PropsWithChildren): JSX.Element => {
  const counter = useRef(0);
  const [currentToast, setCurrentToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, options?: ToastOptions): void => {
    counter.current += 1;
    setCurrentToast({
      id: counter.current,
      message,
      options: {
        ...defaultOptions,
        ...options
      }
    });
  }, []);

  const handleClose = useCallback((_: SyntheticEvent | Event, reason?: string): void => {
    if (reason === 'clickaway') {
      return;
    }

    setCurrentToast(null);
  }, []);

  const contextValue = useMemo(
    () => ({
      showToast
    }),
    [showToast]
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}

      <Snackbar
        key={currentToast?.id}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        autoHideDuration={currentToast?.options.autoHideDurationMs ?? null}
        onClose={handleClose}
        open={Boolean(currentToast)}
      >
        <Alert
          aria-live="polite"
          elevation={6}
          onClose={handleClose}
          severity={currentToast?.options.severity ?? 'info'}
          sx={{ width: '100%' }}
          variant="filled"
        >
          {currentToast?.message}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextValue => {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error('useToast must be used inside ToastProvider.');
  }

  return context;
};