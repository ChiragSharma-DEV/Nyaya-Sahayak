import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';

import { ROUTE_PATHS } from '@app/routes/routePaths';

import { ResetPasswordForm } from '@features/auth/components/ResetPasswordForm';

const ResetPasswordPage = (): JSX.Element => {
    return (
        <Stack spacing={2}>
            <Typography component="h2" variant="h5" sx={{ fontWeight: 600 }}>
                Reset Password
            </Typography>
            <Typography color="text.secondary" variant="body2">
                Please enter the verification code sent to your email and choose a new password.
            </Typography>

            <ResetPasswordForm />

            <Box sx={{ mt: 2, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                    Back to{' '}
                    <Link component={RouterLink} to={ROUTE_PATHS.login}>
                        Sign in
                    </Link>
                </Typography>
            </Box>
        </Stack>
    );
};

export default ResetPasswordPage;
