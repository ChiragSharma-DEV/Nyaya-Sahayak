import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import Snackbar from '@mui/material/Snackbar';
import Alert, { AlertColor } from '@mui/material/Alert';
import Slide from '@mui/material/Slide';

export interface ToastMessage {
    id: number;
    message: string;
    severity: AlertColor;
    duration?: number;
}

interface ToastContextType {
    success: (msg: string, duration?: number) => void;
    error: (msg: string, duration?: number) => void;
    warning: (msg: string, duration?: number) => void;
    info: (msg: string, duration?: number) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within a ToastProvider');
    return ctx;
};

let toastIdCounter = 0;

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [queue, setQueue] = useState<ToastMessage[]>([]);
    const [open, setOpen] = useState(false);
    const [currentToast, setCurrentToast] = useState<ToastMessage | undefined>(undefined);

    const processQueue = useCallback(() => {
        if (queue.length > 0) {
            setCurrentToast(queue[0]);
            setOpen(true);
            setQueue((prev) => prev.slice(1));
        }
    }, [queue]);

    const addToast = useCallback((message: string, severity: AlertColor, duration = 4000) => {
        setQueue((prev) => [...prev, { id: ++toastIdCounter, message, severity, duration }]);
    }, []);

    React.useEffect(() => {
        if (queue.length > 0 && !currentToast) {
            processQueue();
        } else if (open && currentToast && queue.length > 0) {
            // If a new toast comes in, close current one immediately to speed up queue
            setOpen(false);
        }
    }, [queue, currentToast, open, processQueue]);

    const handleClose = (_event: React.SyntheticEvent | Event, reason?: string) => {
        if (reason === 'clickaway') return;
        setOpen(false);
    };

    const handleExited = () => {
        setCurrentToast(undefined);
    };

    const methods = React.useMemo<ToastContextType>(() => ({
        success: (m, d) => addToast(m, 'success', d),
        error: (m, d) => addToast(m, 'error', d),
        warning: (m, d) => addToast(m, 'warning', d),
        info: (m, d) => addToast(m, 'info', d),
    }), [addToast]);

    return (
        <ToastContext.Provider value={methods}>
            {children}
            <Snackbar
                key={currentToast?.id}
                open={open}
                autoHideDuration={currentToast?.duration ?? 4000}
                onClose={handleClose}
                TransitionProps={{ onExited: handleExited }}
                TransitionComponent={Slide}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert
                    onClose={handleClose}
                    severity={currentToast?.severity}
                    variant="filled"
                    sx={{ width: '100%', boxShadow: 3 }}
                >
                    {currentToast?.message}
                </Alert>
            </Snackbar>
        </ToastContext.Provider>
    );
};
