import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';

import { ROUTE_PATHS } from '@app/routes/routePaths';

import { RegisterForm } from '@features/auth/components/RegisterForm';

const RegisterPage = (): JSX.Element => {
    return (
        <Stack spacing={2}>
            <Typography component="h2" variant="h5" sx={{ fontWeight: 600 }}>
                Create an account
            </Typography>
            <Typography color="text.secondary" variant="body2">
                Sign up to access Nyaya-Sahayak services.
            </Typography>

            <RegisterForm />

            <Box sx={{ mt: 2, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                    Already have an account?{' '}
                    <Link component={RouterLink} to={ROUTE_PATHS.login}>
                        Sign in here
                    </Link>
                </Typography>
            </Box>
        </Stack>
    );
};

export default RegisterPage;
