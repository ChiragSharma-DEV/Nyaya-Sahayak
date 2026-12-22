import React, { ErrorInfo } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { DefaultErrorFallback } from './DefaultErrorFallback';

interface GlobalErrorBoundaryProps {
    children: React.ReactNode;
}

const logErrorToService = (error: unknown, info: ErrorInfo) => {
    // In a real application, this would send to Sentry, DataDog, etc.
    console.error("Global Error Caught:", error, info);
};

export const GlobalErrorBoundary: React.FC<GlobalErrorBoundaryProps> = ({ children }) => {
    return (
        <ErrorBoundary
            FallbackComponent={(props) => <DefaultErrorFallback {...props} fullPage={true} title="Application Error" />}
            onError={logErrorToService}
            onReset={() => {
                // Reset application state on global recovery
                window.location.href = '/';
            }}
        >
            {children}
        </ErrorBoundary>
    );
};
