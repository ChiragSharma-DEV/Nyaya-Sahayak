import PersonIcon from '@mui/icons-material/Person';
import PersonRemoveIcon from '@mui/icons-material/PersonRemove';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    Typography,
    TextField,
    Autocomplete,
    Select,
    MenuItem,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    IconButton,
    Chip,
    Alert,
    Snackbar,
    Avatar,
    Divider,
    Stack
} from '@mui/material';
import React, { useState, useMemo } from 'react';

export interface SharedUser {
    userId: string;
    name: string;
    role: 'viewer' | 'editor';
}

// Mock dataset of available users in the system to share with
const availableUsers = [
    { userId: 'u1', name: 'Alice Smith' },
    { userId: 'u2', name: 'Bob Johnson' },
    { userId: 'u3', name: 'Charlie Davis' },
    { userId: 'u4', name: 'Diana Evans' },
    { userId: 'u5', name: 'Evan Wright' },
    { userId: 'u6', name: 'Fiona Green' }
];

interface DocumentShareModalProps {
    open: boolean;
    onClose: () => void;
    documentName: string;
    ownerId: string; // The ID of the owner
    isPendingDeletion: boolean;
    initialSharedUsers: SharedUser[];
    onShareUpdate: (updatedSharedUsers: SharedUser[]) => void;
}

export const DocumentShareModal: React.FC<DocumentShareModalProps> = ({
    open,
    onClose,
    documentName,
    ownerId,
    isPendingDeletion,
    initialSharedUsers,
    onShareUpdate
}) => {
    const [sharedList, setSharedList] = useState<SharedUser[]>(initialSharedUsers);
    const [selectedUser, setSelectedUser] = useState<{ userId: string; name: string } | null>(null);
    const [selectedRole, setSelectedRole] = useState<'viewer' | 'editor'>('viewer');
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    // Sync initial state when modal opens (if needed)
    React.useEffect(() => {
        if (open) {
            setSharedList(initialSharedUsers);
            setSelectedUser(null);
            setSelectedRole('viewer');
        }
    }, [open, initialSharedUsers]);

    // Filter out users who are already in the sharedList or the owner
    const unselectedUsers = useMemo(() => {
        return availableUsers.filter(
            (user) =>
                user.userId !== ownerId &&
                !sharedList.some((su) => su.userId === user.userId)
        );
    }, [sharedList, ownerId]);

    const handleAddUser = () => {
        if (!selectedUser) return;

        const newUser: SharedUser = {
            userId: selectedUser.userId,
            name: selectedUser.name,
            role: selectedRole
        };

        const updatedList = [...sharedList, newUser];
        setSharedList(updatedList);
        onShareUpdate(updatedList);

        setToastMessage(`Added ${selectedUser.name} as a ${selectedRole}.`);
        setSelectedUser(null);
        setSelectedRole('viewer');
    };

    const handleRemoveUser = (userIdToRemove: string) => {
        if (userIdToRemove === ownerId) {
            setToastMessage("Cannot remove the document owner.");
            return;
        }

        const removedUser = sharedList.find(u => u.userId === userIdToRemove);
        const updatedList = sharedList.filter(u => u.userId !== userIdToRemove);

        setSharedList(updatedList);
        onShareUpdate(updatedList);

        if (removedUser) {
            setToastMessage(`Removed access for ${removedUser.name}.`);
        }
    };

    return (
        <>
            <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
                <DialogTitle>
                    Share Document
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {documentName}
                    </Typography>
                </DialogTitle>
                <DialogContent dividers>

                    {isPendingDeletion && (
                        <Alert severity="warning" sx={{ mb: 3 }}>
                            Document scheduled for deletion. Sharing disabled.
                        </Alert>
                    )}

                    {/* SECTION A: ADD USER */}
                    <Box sx={{ mb: 4, opacity: isPendingDeletion ? 0.6 : 1, pointerEvents: isPendingDeletion ? 'none' : 'auto' }}>
                        <Typography variant="subtitle2" gutterBottom fontWeight="bold">
                            Add User
                        </Typography>
                        <Stack direction="row" spacing={2} alignItems="center">
                            <Autocomplete
                                size="small"
                                options={unselectedUsers}
                                getOptionLabel={(option) => option.name}
                                value={selectedUser}
                                onChange={(_event, newValue) => { setSelectedUser(newValue); }}
                                renderInput={(params) => <TextField {...params} placeholder="Search users by name..." />}
                                sx={{ flexGrow: 1 }}
                                disabled={isPendingDeletion}
                            />
                            <Select
                                size="small"
                                value={selectedRole}
                                onChange={(e) => { setSelectedRole(e.target.value as 'viewer' | 'editor'); }}
                                sx={{ width: 120 }}
                                disabled={isPendingDeletion}
                            >
                                <MenuItem value="viewer">Viewer</MenuItem>
                                <MenuItem value="editor">Editor</MenuItem>
                            </Select>
                            <Button
                                variant="contained"
                                onClick={handleAddUser}
                                disabled={!selectedUser || isPendingDeletion}
                            >
                                Add
                            </Button>
                        </Stack>
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    {/* SECTION B: SHARED USERS LIST */}
                    <Box>
                        <Typography variant="subtitle2" gutterBottom fontWeight="bold">
                            People with access
                        </Typography>

                        <List disablePadding>
                            {/* Owner always shown first */}
                            <ListItem sx={{ px: 0 }}>
                                <ListItemIcon sx={{ minWidth: 40 }}>
                                    <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                                        <PersonIcon fontSize="small" />
                                    </Avatar>
                                </ListItemIcon>
                                <ListItemText
                                    primary="You"
                                    secondary="owner"
                                    secondaryTypographyProps={{ sx: { textTransform: 'capitalize' } }}
                                />
                                <Chip label="Owner" size="small" sx={{ bgcolor: 'grey.300', color: 'text.secondary', fontWeight: 'bold' }} />
                            </ListItem>

                            {sharedList.length === 0 ? (
                                <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center', fontStyle: 'italic' }}>
                                    This document is not shared with anyone.
                                </Typography>
                            ) : (
                                sharedList.map((user) => (
                                    <ListItem key={user.userId} sx={{ px: 0 }}>
                                        <ListItemIcon sx={{ minWidth: 40 }}>
                                            <Avatar sx={{ width: 32, height: 32, bgcolor: 'grey.200' }}>
                                                <PersonIcon fontSize="small" color="action" />
                                            </Avatar>
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={user.name}
                                        />
                                        <Stack direction="row" spacing={2} alignItems="center">
                                            <Chip
                                                label={user.role}
                                                size="small"
                                                color={user.role === 'editor' ? 'secondary' : 'info'}
                                                variant={user.role === 'editor' ? 'filled' : 'outlined'}
                                                sx={{ textTransform: 'capitalize' }}
                                            />
                                            <IconButton
                                                edge="end"
                                                aria-label="remove access"
                                                size="small"
                                                color="error"
                                                onClick={() => { handleRemoveUser(user.userId); }}
                                                disabled={isPendingDeletion}
                                            >
                                                <PersonRemoveIcon fontSize="small" />
                                            </IconButton>
                                        </Stack>
                                    </ListItem>
                                ))
                            )}
                        </List>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={onClose} variant="outlined" color="primary">
                        Done
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={!!toastMessage}
                autoHideDuration={3000}
                onClose={() => { setToastMessage(null); }}
                message={toastMessage}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            />
        </>
    );
};
