
import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import CircularProgress from '@mui/material/CircularProgress';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';

import { ROUTE_PATHS } from '@app/routes/routePaths';

import { useAuth } from '@features/auth/hooks/useAuth';
import {
  loginSchema,
  type LoginFormValues
} from '@features/auth/schemas/login.schema';
import { AuthServiceError } from '@features/auth/services/authService';

import type { SubmitHandler } from 'react-hook-form';

interface LoginLocationState {
  from?: string;
}

const getRedirectPath = (state: unknown): string => {
  if (typeof state !== 'object' || state === null) {
    return ROUTE_PATHS.documents;
  }

  const typedState = state as LoginLocationState;
  return typedState.from ?? ROUTE_PATHS.documents;
};

export const LoginForm = (): JSX.Element => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onSubmit',
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false
    }
  });

  const onSubmit: SubmitHandler<LoginFormValues> = async (values) => {
    setErrorMessage(null);

    try {
      await login(values);
      navigate(getRedirectPath(location.state), { replace: true });
    } catch (error: unknown) {
      if (error instanceof AuthServiceError) {
        setErrorMessage(error.message);
        return;
      }

      setErrorMessage('Unable to sign in right now. Please try again.');
    }
  };

  return (
    <Box component="form" noValidate onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
      <Stack spacing={2.5}>
        {errorMessage ? (
          <Alert role="alert" severity="error">
            {errorMessage}
          </Alert>
        ) : null}
        <TextField
          {...register('email')}
          autoComplete="email"
          error={Boolean(errors.email)}
          fullWidth
          helperText={errors.email?.message}
          id="email"
          label="Email"
          required
        />
        <TextField
          {...register('password')}
          autoComplete="current-password"
          error={Boolean(errors.password)}
          fullWidth
          helperText={errors.password?.message}
          id="password"
          label="Password"
          required
          type="password"
        />
        <FormControlLabel
          control={<Checkbox {...register('rememberMe')} color="primary" />}
          label="Remember me on this device"
        />
        <Button
          disabled={isSubmitting}
          fullWidth
          size="large"
          type="submit"
          variant="contained"
        >
          {isSubmitting ? (
            <CircularProgress aria-label="Signing in" color="inherit" size={22} />
          ) : (
            'Sign In'
          )}
        </Button>
      </Stack>
    </Box>
  );
};
