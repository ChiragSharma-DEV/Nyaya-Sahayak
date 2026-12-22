import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip
} from '@mui/material';

import { Shortcut } from '@shared/hooks/useKeyboardShortcuts';

interface KeyboardHelpModalProps {
    open: boolean;
    onClose: () => void;
    shortcuts: Array<Shortcut>;
}

export const KeyboardHelpModal = ({ open, onClose, shortcuts }: KeyboardHelpModalProps) => {
    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth aria-labelledby="keyboard-shortcuts-title">
            <DialogTitle id="keyboard-shortcuts-title">Keyboard Shortcuts</DialogTitle>
            <DialogContent dividers>
                <TableContainer component={Paper} elevation={0}>
                    <Table size="small" aria-label="keyboard shortcuts list">
                        <TableHead>
                            <TableRow>
                                <TableCell component="th">Action</TableCell>
                                <TableCell component="th" align="right">Shortcut</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {shortcuts.map((shortcut, index) => (
                                <TableRow key={index} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                                    <TableCell component="th" scope="row">
                                        {shortcut.description}
                                    </TableCell>
                                    <TableCell align="right">
                                        {shortcut.ctrlKey && <Chip size="small" label="Ctrl" sx={{ mr: 0.5 }} />}
                                        {shortcut.altKey && <Chip size="small" label="Alt" sx={{ mr: 0.5 }} />}
                                        {shortcut.shiftKey && <Chip size="small" label="Shift" sx={{ mr: 0.5 }} />}
                                        {shortcut.metaKey && <Chip size="small" label="Cmd/Win" sx={{ mr: 0.5 }} />}
                                        <Chip size="small" label={shortcut.key.toUpperCase()} />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} color="primary" autoFocus>
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    );
};
