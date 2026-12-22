import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';

import { ROUTE_PATHS } from '@app/routes/routePaths';

import { ForgotPasswordForm } from '@features/auth/components/ForgotPasswordForm';

const ForgotPasswordPage = (): JSX.Element => {
    return (
        <Stack spacing={2}>
            <Typography component="h2" variant="h5" sx={{ fontWeight: 600 }}>
                Forgot Password
            </Typography>
            <Typography color="text.secondary" variant="body2">
                Enter your email address and we'll send you a link to reset your password.
            </Typography>

            <ForgotPasswordForm />

            <Box sx={{ mt: 2, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                    Remembered your password?{' '}
                    <Link component={RouterLink} to={ROUTE_PATHS.login}>
                        Sign in
                    </Link>
                </Typography>
            </Box>
        </Stack>
    );
};

export default ForgotPasswordPage;
