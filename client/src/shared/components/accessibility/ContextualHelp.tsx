import React, { useState } from 'react';
import {
    IconButton,
    Popover,
    Typography,
    Box,
    Tooltip,
} from '@mui/material';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

export interface ContextualHelpProps {
    title: string;
    description: string | React.ReactNode;
    iconSize?: 'small' | 'medium' | 'large';
}

export const ContextualHelp: React.FC<ContextualHelpProps> = ({
    title,
    description,
    iconSize = 'small',
}) => {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const open = Boolean(anchorEl);
    const id = open ? 'contextual-help-popover' : undefined;

    return (
        <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', ml: 0.5 }}>
            <Tooltip title={title}>
                <IconButton
                    aria-label={`Help about ${title}`}
                    aria-describedby={id}
                    size={iconSize}
                    onClick={handleClick}
                    color="info"
                    sx={{ p: 0.5 }}
                >
                    <HelpOutlineIcon fontSize="inherit" />
                </IconButton>
            </Tooltip>
            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'center',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'center',
                }}
                slotProps={{
                    paper: {
                        sx: { p: 2, maxWidth: 300, mt: 1 },
                        elevation: 8,
                    }
                }}
            >
                <Typography variant="subtitle2" component="h6" gutterBottom fontWeight="bold">
                    {title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {description}
                </Typography>
            </Popover>
        </Box>
    );
};
