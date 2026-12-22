import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { LoginForm } from '@features/auth/components/LoginForm';

const LoginPage = (): JSX.Element => {
  return (
    <Stack spacing={2}>
      <Typography component="h2" variant="h5" sx={{ fontWeight: 600 }}>
        Welcome back
      </Typography>
      <Typography color="text.secondary" variant="body2">
        Use your official organization credentials.
      </Typography>
      <LoginForm />
    </Stack>
  );
};

export default LoginPage;