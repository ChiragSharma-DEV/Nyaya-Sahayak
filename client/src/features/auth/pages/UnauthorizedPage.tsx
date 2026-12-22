
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';

import { ROUTE_PATHS } from '@app/routes/routePaths';

const UnauthorizedPage = (): JSX.Element => {
  return (
    <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', px: 2 }}>
      <Stack spacing={2} sx={{ width: 'min(520px, 100%)' }}>
        <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
          Access restricted
        </Typography>
        <Typography color="text.secondary">
          Your account does not have permission to view this resource.
        </Typography>
        <Button component={RouterLink} to={ROUTE_PATHS.documents} variant="contained">
          Go to documents
        </Button>
      </Stack>
    </Box>
  );
};

export default UnauthorizedPage;