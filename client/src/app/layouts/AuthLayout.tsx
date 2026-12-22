
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { Outlet } from 'react-router-dom';

export const AuthLayout = (): JSX.Element => {
  return (
    <Box
      component="main"
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        placeItems: 'center',
        px: 2,
        background:
          'radial-gradient(circle at 10% 10%, rgba(11,95,255,0.12), transparent 40%), radial-gradient(circle at 90% 90%, rgba(0,181,173,0.14), transparent 35%)'
      }}
    >
      <Paper
        elevation={4}
        sx={{
          width: '100%',
          maxWidth: 480,
          p: { xs: 3, sm: 4 },
          borderRadius: 3
        }}
      >
        <Typography component="h1" variant="h4" sx={{ mb: 1, fontWeight: 700 }}>
          Nyaya-Sahayak
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Sign in to continue to your legal intelligence workspace.
        </Typography>
        <Outlet />
      </Paper>
    </Box>
  );
};