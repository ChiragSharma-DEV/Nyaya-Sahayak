
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';

import { ROUTE_PATHS } from '@app/routes/routePaths';

export const NotFoundPage = (): JSX.Element => {
  return (
    <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', px: 2 }}>
      <Stack spacing={2} alignItems="flex-start">
        <Typography component="h1" variant="h3" fontWeight={700}>
          Page not found
        </Typography>
        <Typography color="text.secondary">
          The page you are looking for does not exist or was moved.
        </Typography>
        <Button component={RouterLink} to={ROUTE_PATHS.documents} variant="contained">
          Go to dashboard
        </Button>
      </Stack>
    </Box>
  );
};