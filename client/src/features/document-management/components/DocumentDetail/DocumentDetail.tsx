import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import DeleteIcon from '@mui/icons-material/Delete';
import DescriptionIcon from '@mui/icons-material/Description';
import DownloadIcon from '@mui/icons-material/Download';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RestoreIcon from '@mui/icons-material/Restore';
import ShareIcon from '@mui/icons-material/Share';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Grid,
    Chip,
    LinearProgress,
    Alert,
    Stack,
    Button,
    Divider,
    Paper,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Snackbar
} from '@mui/material';
import React, { useMemo, useState, useEffect } from 'react';


import type { DocumentData } from '@app/routes/AppRouter';

import { DocumentShareModal } from './DocumentShareModal';

import type { SharedUser } from './DocumentShareModal';

export interface DocumentDetailProps {
    documentId: string;
    documents: DocumentData[];
    setDocuments: React.Dispatch<React.SetStateAction<DocumentData[]>>;
}

export const DocumentDetail: React.FC<DocumentDetailProps> = ({ documentId, documents, setDocuments }) => {
    // Find document securely
    const documentFromDb = useMemo(() => documents.find(doc => String(doc.documentId) === String(documentId)), [documents, documentId]);

    // Local state for UI Simulation
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isPendingDeletion, setIsPendingDeletion] = useState(false);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    // Need local state for shared users to allow the modal to update it
    const [sharedUsers, setSharedUsers] = useState<SharedUser[]>([]);

    // Initialize shared users when document loads
    useEffect(() => {
        if (documentFromDb) {
            setSharedUsers(documentFromDb.sharedWith);
        }
    }, [documentFromDb]);

    if (!documentFromDb) {
        return (
            <Box sx={{ mt: 4 }}>
                <Alert severity="error">Document not found.</Alert>
            </Box>
        );
    }

    // Derived effective document state applying simulated deletion directly
    const effectiveDocument: DocumentData = {
        ...documentFromDb,
        status: isPendingDeletion ? 'pendingDeletion' : documentFromDb.status
    };

    const handleConfirmDelete = () => {
        // Simulate 10% chance of an error
        if (Math.random() > 0.9) {
            setToastMessage('An error occurred during deletion. Please try again.');
            setIsDeleteDialogOpen(false);
            return;
        }

        setIsPendingDeletion(true);
        setIsDeleteDialogOpen(false);
        setToastMessage('Document moved to pending deletion queue.');
    };

    const handleUndoDeletion = () => {
        setIsPendingDeletion(false);
        setToastMessage('Document deletion cancelled.');
    };

    const renderStatusBadge = () => {
        switch (effectiveDocument.status) {
            case 'processing':
                return <Chip icon={<CircularProgress size={14} sx={{ color: 'warning.dark' }} />} label="Processing" color="warning" size="small" variant="outlined" sx={{ fontWeight: 'bold' }} />;
            case 'indexed':
                return <Chip label="Indexed" color="success" size="small" variant="filled" />;
            case 'failed':
                return <Chip label="Failed" color="error" size="small" variant="filled" />;
            case 'pendingDeletion':
                return <Chip label="Pending Deletion" size="small" variant="filled" sx={{ bgcolor: 'grey.300', color: 'text.secondary' }} />;
            case 'uploaded':
            default:
                return <Chip label="Uploaded" color="default" size="small" variant="outlined" />;
        }
    };

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleString();
    };

    return (
        <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 4 }}>

            {/* UNDO BANNER */}
            {isPendingDeletion && (
                <Alert
                    severity="warning"
                    variant="filled"
                    sx={{ alignItems: 'center' }}
                    action={
                        <Button
                            color="inherit"
                            size="small"
                            onClick={handleUndoDeletion}
                            startIcon={<RestoreIcon />}
                        >
                            Undo Delete
                        </Button>
                    }
                >
                    <strong>Document scheduled for permanent deletion in 48 hours.</strong>
                </Alert>
            )}

            {/* SECTION 1: METADATA */}
            <Card variant="outlined" sx={{ opacity: isPendingDeletion ? 0.6 : 1, transition: 'opacity 0.3s' }}>
                <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                        <DescriptionIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
                        <Box>
                            <Typography variant="h5" fontWeight="bold">
                                {effectiveDocument.fileName}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 0.5 }}>
                                {renderStatusBadge()}
                                <Typography variant="body2" color="text.secondary">
                                    {effectiveDocument.fileType}
                                </Typography>
                            </Box>
                        </Box>
                    </Box>

                    <Divider sx={{ mb: 3 }} />

                    <Grid container spacing={3}>
                        <Grid item xs={12} sm={6} md={3}>
                            <Typography variant="caption" color="text.secondary" display="block">Uploaded</Typography>
                            <Typography variant="body1">{formatDate(effectiveDocument.uploadedAt)}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Typography variant="caption" color="text.secondary" display="block">Pages</Typography>
                            <Typography variant="body1">{effectiveDocument.pageCount}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Typography variant="caption" color="text.secondary" display="block">Words</Typography>
                            <Typography variant="body1">{effectiveDocument.wordCount ?? 'N/A'}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Typography variant="caption" color="text.secondary" display="block">Owner ID</Typography>
                            <Typography variant="body1" sx={{ fontFamily: 'monospace' }}>{effectiveDocument.ownerId}</Typography>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            {/* SECTION 2: PROCESSING STATUS */}
            <Card variant="outlined" sx={{ opacity: isPendingDeletion ? 0.6 : 1, transition: 'opacity 0.3s' }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Processing Status
                    </Typography>

                    <Box sx={{ mt: 2 }}>
                        {effectiveDocument.status === 'processing' && (
                            <Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                    <Typography variant="body2" color="text.secondary">Extracting text and indexing...</Typography>
                                    <Typography variant="body2" color="text.secondary">Started: {formatDate(effectiveDocument.processingStartedAt)}</Typography>
                                </Box>
                                <LinearProgress />
                            </Box>
                        )}

                        {effectiveDocument.status === 'indexed' && (
                            <Alert icon={<CheckCircleOutlineIcon fontSize="inherit" />} severity="success" variant="outlined">
                                Document successfully processed and indexed on {formatDate(effectiveDocument.processingCompletedAt)}.
                            </Alert>
                        )}

                        {effectiveDocument.status === 'failed' && (
                            <Alert icon={<ErrorOutlineIcon fontSize="inherit" />} severity="error" variant="filled">
                                <Typography variant="subtitle2" gutterBottom>Processing Failed</Typography>
                                <Typography variant="body2">{effectiveDocument.errorMessage}</Typography>
                            </Alert>
                        )}

                        {effectiveDocument.status === 'uploaded' && (
                            <Typography variant="body2" color="text.secondary">
                                Document is queued for processing.
                            </Typography>
                        )}

                        {effectiveDocument.status === 'pendingDeletion' && (
                            <Typography variant="body2" color="text.secondary">
                                Document processing is suspended due to pending deletion.
                            </Typography>
                        )}
                    </Box>
                </CardContent>
            </Card>

            {/* SECTION 3: EXTRACTED TEXT PREVIEW (Only if indexed) */}
            {effectiveDocument.status === 'indexed' && effectiveDocument.extractedTextPreview && (
                <Card variant="outlined" sx={{ opacity: isPendingDeletion ? 0.6 : 1, transition: 'opacity 0.3s' }}>
                    <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="h6">
                                Extracted Text Preview
                            </Typography>
                            {effectiveDocument.confidenceScore !== undefined && (
                                <Chip
                                    label={`Confidence: ${effectiveDocument.confidenceScore}%`}
                                    color={effectiveDocument.confidenceScore > 90 ? 'success' : 'warning'}
                                    size="small"
                                    variant="outlined"
                                />
                            )}
                        </Box>
                        <Paper
                            variant="outlined"
                            sx={{
                                p: 2,
                                maxHeight: '300px',
                                overflowY: 'auto',
                                bgcolor: 'grey.50'
                            }}
                        >
                            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', fontFamily: 'serif', lineHeight: 1.6 }}>
                                {effectiveDocument.extractedTextPreview}
                            </Typography>
                        </Paper>
                    </CardContent>
                </Card>
            )}

            {/* SECTION 4: ACTIONS */}
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 2 }}>
                <Button
                    variant="outlined"
                    startIcon={<ShareIcon />}
                    disabled={isPendingDeletion}
                    onClick={() => { setIsShareModalOpen(true); }}
                >
                    Share...
                </Button>
                <Button
                    variant="outlined"
                    color="error"
                    startIcon={<DeleteIcon />}
                    disabled={isPendingDeletion}
                    onClick={() => { setIsDeleteDialogOpen(true); }}
                >
                    Delete
                </Button>
                <Button
                    variant="contained"
                    startIcon={<DownloadIcon />}
                    disabled={isPendingDeletion}
                    onClick={() => { console.log('Download clicked for', effectiveDocument.documentId); }}
                >
                    Download Original
                </Button>
            </Box>

            {/* SHARE DOCUMENT MODAL */}
            <DocumentShareModal
                open={isShareModalOpen}
                onClose={() => { setIsShareModalOpen(false); }}
                documentName={effectiveDocument.fileName}
                ownerId={effectiveDocument.ownerId}
                isPendingDeletion={isPendingDeletion}
                initialSharedUsers={sharedUsers}
                onShareUpdate={setSharedUsers}
            />

            {/* DELETE CONFIRMATION MODAL */}
            <Dialog
                open={isDeleteDialogOpen}
                onClose={() => { setIsDeleteDialogOpen(false); }}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
            >
                <DialogTitle id="alert-dialog-title">
                    Confirm Document Deletion
                </DialogTitle>
                <DialogContent>
                    <DialogContentText id="alert-dialog-description">
                        Are you sure you want to delete <strong>{effectiveDocument.fileName}</strong>?
                        <Box sx={{ mt: 2 }}>
                            <Alert severity="warning" variant="standard">
                                This document will be permanently deleted after 48 hours. You can undo this action within that timeframe.
                            </Alert>
                        </Box>
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ p: 2, pt: 0 }}>
                    <Button onClick={() => { setIsDeleteDialogOpen(false); }} color="inherit">Cancel</Button>
                    <Button onClick={handleConfirmDelete} color="error" variant="contained" autoFocus>
                        Confirm Delete
                    </Button>
                </DialogActions>
            </Dialog>

            {/* SIMULATED TOAST NOTIFICATIONS */}
            <Snackbar
                open={!!toastMessage}
                autoHideDuration={4000}
                onClose={() => { setToastMessage(null); }}
                message={toastMessage}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            />
        </Box>
    );
};
