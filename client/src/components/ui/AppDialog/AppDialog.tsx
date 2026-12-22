import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import { AppButton } from '../AppButton';

export interface AppConfirmationDialogProps {
    open: boolean;
    title: string;
    message: React.ReactNode;
    confirmText?: string;
    cancelText?: string;
    isDanger?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    loading?: boolean;
}

export const AppConfirmationDialog: React.FC<AppConfirmationDialogProps> = ({
    open,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    isDanger = false,
    onConfirm,
    onCancel,
    loading = false,
}) => {
    return (
        <Dialog open={open} onClose={!loading ? onCancel : undefined} maxWidth="xs" fullWidth>
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                <DialogContentText>{message}</DialogContentText>
            </DialogContent>
            <DialogActions>
                <AppButton appVariant="ghost" onClick={onCancel} disabled={loading}>
                    {cancelText}
                </AppButton>
                <AppButton
                    appVariant={isDanger ? 'danger' : 'primary'}
                    onClick={onConfirm}
                    loading={loading}
                >
                    {confirmText}
                </AppButton>
            </DialogActions>
        </Dialog>
    );
};

export interface AppAlertDialogProps {
    open: boolean;
    title: string;
    message: React.ReactNode;
    buttonText?: string;
    onClose: () => void;
}

export const AppAlertDialog: React.FC<AppAlertDialogProps> = ({
    open,
    title,
    message,
    buttonText = 'OK',
    onClose,
}) => {
    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                <DialogContentText>{message}</DialogContentText>
            </DialogContent>
            <DialogActions>
                <AppButton appVariant="primary" onClick={onClose}>
                    {buttonText}
                </AppButton>
            </DialogActions>
        </Dialog>
    );
};
