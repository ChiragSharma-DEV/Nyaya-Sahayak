import React from 'react';
import Backdrop from '@mui/material/Backdrop';
import { AppSpinner } from './AppProgress';

export interface AppLoadingOverlayProps {
    open: boolean;
    label?: string;
    zIndex?: number;
}

export const AppLoadingOverlay: React.FC<AppLoadingOverlayProps> = ({
    open,
    label = 'Loading...',
    zIndex
}) => {
    return (
        <Backdrop
            sx={{
                color: '#fff',
                zIndex: zIndex ? zIndex : (theme) => theme.zIndex.drawer + 1,
                backdropFilter: 'blur(3px)'
            }}
            open={open}
        >
            <AppSpinner
                label={label}
                color="inherit"
                center={false}
                sx={{
                    bgcolor: 'rgba(0,0,0,0.6)',
                    p: 3,
                    borderRadius: 2
                }}
            />
        </Backdrop>
    );
};
