import React from 'react';
import Card, { CardProps } from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Box from '@mui/material/Box';

export interface AppCardProps extends Omit<CardProps, 'title'> {
    title?: React.ReactNode;
    subheader?: React.ReactNode;
    action?: React.ReactNode;
    footer?: React.ReactNode;
    footerAlign?: 'left' | 'center' | 'right';
    noPadding?: boolean;
}

export const AppCard: React.FC<AppCardProps> = ({
    title,
    subheader,
    action,
    footer,
    footerAlign = 'left',
    noPadding = false,
    children,
    sx,
    ...rest
}) => {
    const alignMap = {
        left: 'flex-start',
        center: 'center',
        right: 'flex-end',
    };

    return (
        <Card sx={{ display: 'flex', flexDirection: 'column', ...sx }} {...rest}>
            {(title || subheader || action) && (
                <CardHeader
                    title={title}
                    subheader={subheader}
                    action={action}
                    titleTypographyProps={{ variant: 'h6' }}
                />
            )}

            <CardContent sx={{ flexGrow: 1, ...(noPadding && { p: 0, '&:last-child': { pb: 0 } }) }}>
                {children}
            </CardContent>

            {footer && (
                <CardActions sx={{ justifyContent: alignMap[footerAlign], p: 2, pt: 0 }}>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        {footer}
                    </Box>
                </CardActions>
            )}
        </Card>
    );
};
