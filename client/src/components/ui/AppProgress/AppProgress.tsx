import React from 'react';
import CircularProgress, { CircularProgressProps } from '@mui/material/CircularProgress';
import LinearProgress, { LinearProgressProps } from '@mui/material/LinearProgress';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

// ─── AppSpinner ─────────────────────────────────────────────────────────────

export interface AppSpinnerProps extends CircularProgressProps {
    label?: string;
    center?: boolean;
}

export const AppSpinner: React.FC<AppSpinnerProps> = ({
    label,
    center = true,
    sx,
    ...rest
}) => {
    const content = (
        <Box sx={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 1, ...sx }}>
            <CircularProgress {...rest} />
            {label && (
                <Typography variant="body2" color="text.secondary">
                    {label}
                </Typography>
            )}
        </Box>
    );

    if (center) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 4 }}>
                {content}
            </Box>
        );
    }

    return content;
};

// ─── AppProgressBar ─────────────────────────────────────────────────────────

export interface AppProgressBarProps extends LinearProgressProps {
    label?: string;
    showValue?: boolean;
}

export const AppProgressBar: React.FC<AppProgressBarProps> = ({
    label,
    showValue = false,
    value,
    sx,
    ...rest
}) => {
    return (
        <Box sx={{ width: '100%', ...sx }}>
            {(label || showValue) && (
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="body2" color="text.secondary">
                        {label}
                    </Typography>
                    {showValue && value !== undefined && (
                        <Typography variant="body2" color="text.secondary">
                            {Math.round(value)}%
                        </Typography>
                    )}
                </Box>
            )}
            <LinearProgress value={value} sx={{ borderRadius: 1, height: 6 }} {...rest} />
        </Box>
    );
};
