import { Button } from '@mui/material';

export const SkipNav = () => {
    return (
        <Button
            variant="contained"
            color="primary"
            href="#main-content"
            sx={{
                position: 'absolute',
                top: -100,
                left: 16,
                zIndex: 9999,
                transition: 'top 0.2s ease-in-out',
                '&:focus': {
                    top: 16,
                },
            }}
        >
            Skip to main content
        </Button>
    );
};
