
import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useState, useEffect } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';

import { useAuthContext } from '@features/auth/context/AuthContext';
import { profileSchema, type ProfileFormValues } from '@features/auth/schemas/profile.schema';
import { authService, AuthServiceError } from '@features/auth/services/authService';
import { Role } from '@features/auth/types/auth.types';

export const ProfileForm = (): JSX.Element => {
    const { user } = useAuthContext();
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm<ProfileFormValues>({
        resolver: zodResolver(profileSchema),
        mode: 'onSubmit',
        defaultValues: {
            firstName: '',
            lastName: '',
            organization: '',
            barCouncilId: ''
        }
    });

    useEffect(() => {
        if (user) {
            reset({
                firstName: user.firstName,
                lastName: user.lastName,
                organization: user.organization || '',
                barCouncilId: user.barCouncilId || ''
            });
        }
    }, [user, reset]);

    const onSubmit: SubmitHandler<ProfileFormValues> = async (values) => {
        setErrorMessage(null);
        setSuccessMessage(null);

        try {
            await authService.updateProfile(values);
            setSuccessMessage('Profile updated successfully.');
            // NOTE: In a real implementation you might want to call an updateUser method
            // from AuthContext here to sync global state locally without reloading.
        } catch (error: unknown) {
            if (error instanceof AuthServiceError) {
                setErrorMessage(error.message);
                return;
            }
            setErrorMessage('Unable to update profile right now. Please try again.');
        }
    };

    const isLawyer = user?.role === Role.Lawyer;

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

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                        {...register('firstName')}
                        error={Boolean(errors.firstName)}
                        fullWidth
                        helperText={errors.firstName?.message}
                        id="firstName"
                        label="First Name"
                        required
                    />
                    <TextField
                        {...register('lastName')}
                        error={Boolean(errors.lastName)}
                        fullWidth
                        helperText={errors.lastName?.message}
                        id="lastName"
                        label="Last Name"
                        required
                    />
                </Stack>

                <TextField
                    {...register('organization')}
                    error={Boolean(errors.organization)}
                    fullWidth
                    helperText={errors.organization?.message}
                    id="organization"
                    label="Organization"
                />

                {isLawyer && (
                    <TextField
                        {...register('barCouncilId')}
                        error={Boolean(errors.barCouncilId)}
                        fullWidth
                        helperText={errors.barCouncilId?.message}
                        id="barCouncilId"
                        label="Bar Council ID"
                        required
                    />
                )}

                <Button
                    disabled={isSubmitting}
                    fullWidth
                    size="large"
                    type="submit"
                    variant="contained"
                >
                    {isSubmitting ? (
                        <CircularProgress aria-label="Saving" color="inherit" size={22} />
                    ) : (
                        'Save Changes'
                    )}
                </Button>
            </Stack>
        </Box>
    );
};
