import React, { ErrorInfo } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { DefaultErrorFallback } from './DefaultErrorFallback';

interface FeatureErrorBoundaryProps {
    children: React.ReactNode;
    featureName?: string;
}

const logFeatureError = (error: unknown, info: ErrorInfo) => {
    console.error("Feature-level Error Caught:", error, info);
};

export const FeatureErrorBoundary: React.FC<FeatureErrorBoundaryProps> = ({
    children,
    featureName
}) => {
    const title = featureName ? `${featureName} Error` : "Feature Unavailable";

    return (
        <ErrorBoundary
            FallbackComponent={(props) => <DefaultErrorFallback {...props} title={title} fullPage={false} />}
            onError={logFeatureError}
        // Feature boundaries don't necessarily force a full page reload on reset
        >
            {children}
        </ErrorBoundary>
    );
};
