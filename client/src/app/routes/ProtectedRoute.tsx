import { Navigate, useLocation } from 'react-router-dom';

import { ROUTE_PATHS } from '@app/routes/routePaths';

import { useAuth } from '@features/auth/hooks/useAuth';
import type { Role } from '@features/auth/types/auth.types';

import { FullPageLoader } from '@shared/components/ui/FullPageLoader';

import type { PropsWithChildren } from 'react';

interface ProtectedRouteProps extends PropsWithChildren {
  allowedRoles?: Role[];
}

const getRedirectTarget = (pathname: string, search: string): string => {
  return `${pathname}${search}`;
};

export const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps): JSX.Element => {
  const location = useLocation();
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return <FullPageLoader label="Checking authentication..." />;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        replace
        state={{ from: getRedirectTarget(location.pathname, location.search) }}
        to={ROUTE_PATHS.login}
      />
    );
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return (
      <Navigate
        replace
        state={{ from: getRedirectTarget(location.pathname, location.search) }}
        to={ROUTE_PATHS.unauthorized}
      />
    );
  }

  return <>{children}</>;
};