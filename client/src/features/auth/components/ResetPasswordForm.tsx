

import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';

import { ROUTE_PATHS } from '@app/routes/routePaths';

import {
    resetPasswordSchema,
    type ResetPasswordFormValues
} from '@features/auth/schemas/reset-password.schema';
import { authService, AuthServiceError } from '@features/auth/services/authService';

interface LocationState {
    email?: string;
}

export const ResetPasswordForm = (): JSX.Element => {
    const navigate = useNavigate();
    const location = useLocation();
    const state = location.state as LocationState;

    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm<ResetPasswordFormValues>({
        resolver: zodResolver(resetPasswordSchema),
        mode: 'onSubmit',
        defaultValues: {
            email: state?.email || '',
            code: '',
            newPassword: '',
            confirmPassword: ''
        }
    });

    const onSubmit: SubmitHandler<ResetPasswordFormValues> = async (values) => {
        setErrorMessage(null);
        setSuccessMessage(null);

        const payload = {
            email: values.email,
            code: values.code,
            newPassword: values.newPassword
        };

        try {
            await authService.resetPassword(payload);
            setSuccessMessage('Your password has been reset successfully. Redirecting to login...');
            setTimeout(() => {
                navigate(ROUTE_PATHS.login, { replace: true });
            }, 3000);
        } catch (error: unknown) {
            if (error instanceof AuthServiceError) {
                setErrorMessage(error.message);
                return;
            }
            setErrorMessage('Unable to reset password right now. Please try again.');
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

                {successMessage ? (
                    <Alert role="alert" severity="success">
                        {successMessage}
                    </Alert>
                ) : null}

                <TextField
                    {...register('email')}
                    autoComplete="email"
                    error={Boolean(errors.email)}
                    fullWidth
                    helperText={errors.email?.message}
                    id="email"
                    label="Email Address"
                    required
                />

                <TextField
                    {...register('code')}
                    autoComplete="off"
                    error={Boolean(errors.code)}
                    fullWidth
                    helperText={errors.code?.message}
                    id="code"
                    label="Verification Code"
                    required
                    autoFocus={!!state?.email}
                />

                <TextField
                    {...register('newPassword')}
                    autoComplete="new-password"
                    error={Boolean(errors.newPassword)}
                    fullWidth
                    helperText={errors.newPassword?.message}
                    id="newPassword"
                    label="New Password"
                    type="password"
                    required
                />

                <TextField
                    {...register('confirmPassword')}
                    autoComplete="new-password"
                    error={Boolean(errors.confirmPassword)}
                    fullWidth
                    helperText={errors.confirmPassword?.message}
                    id="confirmPassword"
                    label="Confirm New Password"
                    type="password"
                    required
                />

                <Button
                    disabled={isSubmitting || !!successMessage}
                    fullWidth
                    size="large"
                    type="submit"
                    variant="contained"
                >
                    {isSubmitting ? (
                        <CircularProgress aria-label="Processing" color="inherit" size={22} />
                    ) : (
                        'Reset Password'
                    )}
                </Button>
            </Stack>
        </Box>
    );
};
