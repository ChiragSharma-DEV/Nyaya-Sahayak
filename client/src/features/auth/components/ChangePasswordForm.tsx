
import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';

import {
    changePasswordSchema,
    type ChangePasswordFormValues
} from '@features/auth/schemas/change-password.schema';
import { authService, AuthServiceError } from '@features/auth/services/authService';

export const ChangePasswordForm = (): JSX.Element => {
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm<ChangePasswordFormValues>({
        resolver: zodResolver(changePasswordSchema),
        mode: 'onSubmit',
        defaultValues: {
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
        }
    });

    const onSubmit: SubmitHandler<ChangePasswordFormValues> = async (values) => {
        setErrorMessage(null);
        setSuccessMessage(null);

        const payload = {
            currentPassword: values.currentPassword,
            newPassword: values.newPassword
        };

        try {
            await authService.changePassword(payload);
            setSuccessMessage('Password changed successfully.');
            reset();
        } catch (error: unknown) {
            if (error instanceof AuthServiceError) {
                setErrorMessage(error.message);
                return;
            }
            setErrorMessage('Unable to change password right now. Please try again.');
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
                    {...register('currentPassword')}
                    autoComplete="current-password"
                    error={Boolean(errors.currentPassword)}
                    fullWidth
                    helperText={errors.currentPassword?.message}
                    id="currentPassword"
                    label="Current Password"
                    type="password"
                    required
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
                    disabled={isSubmitting}
                    fullWidth
                    size="large"
                    type="submit"
                    variant="outlined"
                >
                    {isSubmitting ? (
                        <CircularProgress aria-label="Updating" color="inherit" size={22} />
                    ) : (
                        'Change Password'
                    )}
                </Button>
            </Stack>
        </Box>
    );
};
