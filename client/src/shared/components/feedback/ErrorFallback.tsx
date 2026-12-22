
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import type { ReactNode } from 'react';

interface ErrorFallbackProps {
  error: Error;
  action?: ReactNode;
  onRetry?: () => void;
}

export const ErrorFallback = ({ error, action, onRetry }: ErrorFallbackProps): JSX.Element => {
  return (
    <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', px: 2 }}>
      <Stack spacing={2} sx={{ width: 'min(640px, 100%)' }}>
        <Alert severity="error">A critical error has occurred.</Alert>
        <Typography color="text.secondary">{error.message}</Typography>
        <Stack direction="row" spacing={1}>
          {onRetry ? (
            <Button onClick={onRetry} variant="contained">
              Try Again
            </Button>
          ) : null}
          {action}
        </Stack>
      </Stack>
    </Box>
  );
};