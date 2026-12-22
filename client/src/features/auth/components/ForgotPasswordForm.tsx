

import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';

import { ROUTE_PATHS } from '@app/routes/routePaths';

import {
    forgotPasswordSchema,
    type ForgotPasswordFormValues
} from '@features/auth/schemas/forgot-password.schema';
import { authService, AuthServiceError } from '@features/auth/services/authService';

export const ForgotPasswordForm = (): JSX.Element => {
    const navigate = useNavigate();
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm<ForgotPasswordFormValues>({
        resolver: zodResolver(forgotPasswordSchema),
        mode: 'onSubmit',
        defaultValues: {
            email: ''
        }
    });

    const onSubmit: SubmitHandler<ForgotPasswordFormValues> = async (values) => {
        setErrorMessage(null);
        setSuccessMessage(null);

        try {
            await authService.forgotPassword(values);
            setSuccessMessage('Password reset instructions have been sent to your email.');
            // Optional: Delay and navigate to reset password page automatically
            setTimeout(() => {
                navigate(ROUTE_PATHS.resetPassword, { state: { email: values.email } });
            }, 3000);
        } catch (error: unknown) {
            if (error instanceof AuthServiceError) {
                setErrorMessage(error.message);
                return;
            }
            setErrorMessage('Unable to process the request right now. Please try again.');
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
                    autoFocus
                />

                <Button
                    disabled={isSubmitting || !!successMessage}
                    fullWidth
                    size="large"
                    type="submit"
                    variant="contained"
                >
                    {isSubmitting ? (
                        <CircularProgress aria-label="Sending" color="inherit" size={22} />
                    ) : (
                        'Send Reset Link'
                    )}
                </Button>
            </Stack>
        </Box>
    );
};
