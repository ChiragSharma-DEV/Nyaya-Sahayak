import Button from '@mui/material/Button';
import { Component } from 'react';
import { Link as RouterLink } from 'react-router-dom';


import { ROUTE_PATHS } from '@app/routes/routePaths';

import { ErrorFallback } from '@shared/components/feedback/ErrorFallback';

import type { ErrorInfo, PropsWithChildren } from 'react';

interface GlobalErrorBoundaryState {
  error: Error | null;
}

export class GlobalErrorBoundary extends Component<PropsWithChildren, GlobalErrorBoundaryState> {
  public constructor(props: PropsWithChildren) {
    super(props);
    this.state = {
      error: null
    };
  }

  public static getDerivedStateFromError(error: Error): GlobalErrorBoundaryState {
    return {
      error
    };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    if (import.meta.env.DEV) {
       
      console.error('GlobalErrorBoundary caught error', error, errorInfo);
    }
  }

  private readonly handleRetry = (): void => {
    this.setState({ error: null });
  };

  public override render(): JSX.Element {
    if (this.state.error) {
      return (
        <ErrorFallback
          error={this.state.error}
          onRetry={this.handleRetry}
          action={
            <Button component={RouterLink} to={ROUTE_PATHS.documents} variant="outlined">
              Home
            </Button>
          }
        />
      );
    }

    return <>{this.props.children}</>;
  }
}