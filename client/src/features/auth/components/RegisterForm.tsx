
import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';

import { ROUTE_PATHS } from '@app/routes/routePaths';

import { useAuth } from '@features/auth/hooks/useAuth';
import {
    registerSchema,
    type RegisterFormValues
} from '@features/auth/schemas/register.schema';
import { AuthServiceError } from '@features/auth/services/authService';
import { Role } from '@features/auth/types/auth.types';

export const RegisterForm = (): JSX.Element => {
    const navigate = useNavigate();
    const { register: registerAction } = useAuth();
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting }
    } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        mode: 'onSubmit',
        defaultValues: {
            firstName: '',
            lastName: '',
            email: '',
            password: '',
            confirmPassword: '',
            role: Role.Lawyer,
            organization: '',
            barCouncilId: ''
        }
    });

    const selectedRole = watch('role');

    const onSubmit: SubmitHandler<RegisterFormValues> = async (values) => {
        setErrorMessage(null);

        try {
            await registerAction(values);
            navigate(ROUTE_PATHS.documents, { replace: true });
        } catch (error: unknown) {
            if (error instanceof AuthServiceError) {
                setErrorMessage(error.message);
                return;
            }

            setErrorMessage('Unable to register right now. Please try again.');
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

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                        {...register('firstName')}
                        autoComplete="given-name"
                        error={Boolean(errors.firstName)}
                        fullWidth
                        helperText={errors.firstName?.message}
                        id="firstName"
                        label="First Name"
                        required
                        autoFocus
                    />
                    <TextField
                        {...register('lastName')}
                        autoComplete="family-name"
                        error={Boolean(errors.lastName)}
                        fullWidth
                        helperText={errors.lastName?.message}
                        id="lastName"
                        label="Last Name"
                        required
                    />
                </Stack>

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
                    {...register('password')}
                    autoComplete="new-password"
                    error={Boolean(errors.password)}
                    fullWidth
                    helperText={errors.password?.message}
                    id="password"
                    label="Password"
                    required
                    type="password"
                />

                <TextField
                    {...register('confirmPassword')}
                    autoComplete="new-password"
                    error={Boolean(errors.confirmPassword)}
                    fullWidth
                    helperText={errors.confirmPassword?.message}
                    id="confirmPassword"
                    label="Confirm Password"
                    required
                    type="password"
                />

                <FormControl fullWidth error={Boolean(errors.role)}>
                    <InputLabel id="role-select-label">Role</InputLabel>
                    <Select
                        {...register('role')}
                        labelId="role-select-label"
                        id="role-select"
                        label="Role"
                        defaultValue={Role.Admin}
                    >
                        <MenuItem value={Role.Lawyer}>Lawyer</MenuItem>
                        <MenuItem value={Role.Judge}>Judge</MenuItem>
                        <MenuItem value={Role.Admin}>Admin</MenuItem>
                    </Select>
                    {errors.role && <FormHelperText>{errors.role.message}</FormHelperText>}
                </FormControl>

                <TextField
                    {...register('organization')}
                    error={Boolean(errors.organization)}
                    fullWidth
                    helperText={errors.organization?.message}
                    id="organization"
                    label="Organization (Optional)"
                />

                {selectedRole === Role.Lawyer && (
                    <TextField
                        {...register('barCouncilId')}
                        error={Boolean(errors.barCouncilId)}
                        fullWidth
                        helperText={errors.barCouncilId?.message}
                        id="barCouncilId"
                        label="Bar Council ID"
                        required={selectedRole === Role.Lawyer}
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
                        <CircularProgress aria-label="Registering" color="inherit" size={22} />
                    ) : (
                        'Register'
                    )}
                </Button>
            </Stack>
        </Box>
    );
};
