import React from 'react';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import { AppButton } from '../AppButton';

export interface AppFormModalProps extends Omit<DialogProps, 'onSubmit'> {
    open: boolean;
    title: string;
    onClose: () => void;
    onSubmit?: () => void;
    submitText?: string;
    cancelText?: string;
    loading?: boolean;
    children: React.ReactNode;
    hideActions?: boolean;
}

export const AppFormModal: React.FC<AppFormModalProps> = ({
    open,
    title,
    onClose,
    onSubmit,
    submitText = 'Save',
    cancelText = 'Cancel',
    loading = false,
    children,
    hideActions = false,
    fullScreen,
    ...rest
}) => {
    return (
        <Dialog
            open={open}
            onClose={!loading ? onClose : undefined}
            fullWidth
            maxWidth="sm"
            fullScreen={fullScreen}
            {...rest}
        >
            <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {title}
                <IconButton
                    aria-label="close"
                    onClick={onClose}
                    disabled={loading}
                    sx={{ color: (theme) => theme.palette.grey[500] }}
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <DialogContent dividers>
                {children}
            </DialogContent>

            {!hideActions && (
                <DialogActions sx={{ p: 2 }}>
                    <AppButton appVariant="ghost" onClick={onClose} disabled={loading}>
                        {cancelText}
                    </AppButton>
                    {onSubmit && (
                        <AppButton appVariant="primary" onClick={onSubmit} loading={loading}>
                            {submitText}
                        </AppButton>
                    )}
                </DialogActions>
            )}
        </Dialog>
    );
};
