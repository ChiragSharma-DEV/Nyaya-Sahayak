import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';

interface FullPageLoaderProps {
  label?: string;
}

export const FullPageLoader = ({ label = 'Loading...' }: FullPageLoaderProps): JSX.Element => {
  return (
    <Box
      aria-busy="true"
      aria-live="polite"
      role="status"
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        placeItems: 'center',
        textAlign: 'center',
        px: 2
      }}
    >
      <Box>
        <CircularProgress />
        <Typography sx={{ mt: 2 }} variant="body2">
          {label}
        </Typography>
      </Box>
    </Box>
  );
};