import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import { Box, Button, Typography, Paper, Stack } from '@mui/material';
import React from 'react';
import type { FallbackProps } from 'react-error-boundary';

interface DefaultErrorFallbackProps extends FallbackProps {
    title?: string;
    showContactSupport?: boolean;
    fullPage?: boolean;
}

export const DefaultErrorFallback: React.FC<DefaultErrorFallbackProps> = ({
    error,
    resetErrorBoundary,
    title = "Something went wrong",
    showContactSupport = true,
    fullPage = false
}) => {
    const handleContactSupport = () => {
        const errorMsg = error instanceof Error ? error.message : String(error);
        // In a real application, this would open a support modal or mailto link
        window.location.href = "mailto:support@nyayasahayak.in?subject=Application Error&body=Error details: " + encodeURIComponent(errorMsg);
    };

    const content = (
        <Stack spacing={3} alignItems="center" textAlign="center" sx={{ maxWidth: 500, mx: 'auto' }}>
            <ErrorOutlineIcon color="error" sx={{ fontSize: 64 }} />

            <Box>
                <Typography variant="h5" gutterBottom fontWeight="bold">
                    {title}
                </Typography>
                <Typography variant="body1" color="text.secondary" paragraph>
                    We encountered an unexpected error while processing your request. Our team has been notified.
                </Typography>

                {process.env.NODE_ENV === 'development' && (
                    <Paper
                        variant="outlined"
                        sx={{
                            p: 2,
                            mt: 2,
                            bgcolor: 'error.main',
                            color: 'error.contrastText',
                            textAlign: 'left',
                            overflow: 'auto',
                            maxHeight: 200
                        }}
                    >
                        <Typography variant="caption" component="pre" sx={{ whiteSpace: 'pre-wrap', m: 0 }}>
                            {error instanceof Error ? error.message : String(error)}
                            {'\n\n'}
                            {error instanceof Error ? error.stack : ''}
                        </Typography>
                    </Paper>
                )}
            </Box>

            <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 2 }}>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<RefreshIcon />}
                    onClick={resetErrorBoundary}
                >
                    Try Again
                </Button>

                {showContactSupport && (
                    <Button
                        variant="outlined"
                        color="inherit"
                        startIcon={<SupportAgentIcon />}
                        onClick={handleContactSupport}
                    >
                        Contact Support
                    </Button>
                )}
            </Stack>
        </Stack>
    );

    if (fullPage) {
        return (
            <Box sx={{
                minHeight: '100dvh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 3,
                bgcolor: 'background.default'
            }}>
                <Paper elevation={0} sx={{ p: { xs: 3, md: 6 }, borderRadius: 4, bgcolor: 'transparent' }}>
                    {content}
                </Paper>
            </Box>
        );
    }

    return (
        <Paper
            variant="outlined"
            sx={{
                p: { xs: 3, md: 4 },
                my: 2,
                borderRadius: 2,
                borderColor: 'error.main',
                borderWidth: 2
            }}
        >
            {content}
        </Paper>
    );
};
