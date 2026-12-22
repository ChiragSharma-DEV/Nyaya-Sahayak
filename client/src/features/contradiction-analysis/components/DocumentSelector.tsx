import {
    Box,
    Card,
    CardContent,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Checkbox,
    Typography,
    Chip,
    MenuItem,
    Select,
    InputLabel,
    FormControl,
    Stack,
    Tooltip,
    Button,
    Alert,
} from '@mui/material';
import CircularProgress from '@mui/material/CircularProgress';
import React, { useState, useMemo } from 'react';

import type { DocumentData } from '@app/routes/AppRouter';


interface DocumentSelectorProps {
    documents: DocumentData[];
    selectedDocs: DocumentData[];
    onSelectionChange: (docs: DocumentData[]) => void;
}

const StatusBadge: React.FC<{ status: DocumentData['status'] }> = ({ status }) => {
    switch (status) {
        case 'processing':
            return (
                <Chip
                    icon={<CircularProgress size={14} sx={{ color: 'warning.dark' }} />}
                    label="Processing"
                    color="warning"
                    size="small"
                    variant="outlined"
                    sx={{ fontWeight: 'bold' }}
                />
            );
        case 'indexed':
            return <Chip label="Indexed" color="success" size="small" variant="filled" />;
        case 'completed':
            return <Chip label="Completed" color="success" size="small" variant="outlined" />;
        case 'failed':
            return <Chip label="Failed" color="error" size="small" variant="filled" />;
        case 'pendingDeletion':
            return (
                <Chip
                    label="Pending Deletion"
                    size="small"
                    variant="filled"
                    sx={{ bgcolor: 'grey.300', color: 'text.secondary' }}
                />
            );
        case 'uploaded':
        default:
            return <Chip label="Uploaded" color="info" size="small" variant="outlined" />;
    }
};

export const DocumentSelector: React.FC<DocumentSelectorProps> = ({ documents, selectedDocs, onSelectionChange }) => {
    const [typeFilter, setTypeFilter] = useState<string>('all');
    const [hasTriedProceeding, setHasTriedProceeding] = useState(false);

    // Filter documents by type
    // Documents are selectable for analysis unless they are failed or pending deletion
    const filteredDocs = useMemo(() => {
        let result = [...documents];
        if (typeFilter !== 'all') {
            result = result.filter((doc) => doc.documentType === typeFilter);
        }
        return result;
    }, [documents, typeFilter]);

    const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.checked) {
            // Select all valid documents (exclude failed or pending deletion)
            const selectableDocs = filteredDocs.filter(
                (doc) => doc.status !== 'failed' && doc.status !== 'pendingDeletion'
            );
            onSelectionChange(selectableDocs);
            return;
        }
        onSelectionChange([]);
    };

    const handleCheckboxClick = (doc: DocumentData) => {
        if (doc.status === 'failed' || doc.status === 'pendingDeletion') return; // Skip invalid documents

        const selectedIndex = selectedDocs.findIndex(d => d.documentId === doc.documentId);
        let newSelected: DocumentData[] = [];

        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selectedDocs, doc);
        } else if (selectedIndex === 0) {
            newSelected = newSelected.concat(selectedDocs.slice(1));
        } else if (selectedIndex === selectedDocs.length - 1) {
            newSelected = newSelected.concat(selectedDocs.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                selectedDocs.slice(0, selectedIndex),
                selectedDocs.slice(selectedIndex + 1)
            );
        }
        onSelectionChange(newSelected);
    };

    const isSelected = (documentId: string) => selectedDocs.some(d => d.documentId === documentId);

    // Determine if all *selectable* docs are selected
    const selectableCount = filteredDocs.filter(
        (d) => d.status !== 'failed' && d.status !== 'pendingDeletion'
    ).length;
    const isAllSelected = selectableCount > 0 && selectedDocs.length === selectableCount;
    const isIndeterminate = selectedDocs.length > 0 && selectedDocs.length < selectableCount;

    const validSelection = selectedDocs.length >= 2;

    const handleProceed = () => {
        setHasTriedProceeding(true);
        if (validSelection) {
            console.log('Proceeding to Analysis with docs:', selectedDocs);
            // Next steps for Task 5.2/5.3 would happen here.
        }
    };

    return (
        <Card>
            <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
                <Typography variant="h6" gutterBottom>
                    Select Documents for Analysis
                </Typography>

                <Stack direction="row" spacing={2} sx={{ mb: 3, mt: 2 }} alignItems="center">
                    <FormControl size="small" sx={{ minWidth: 200 }}>
                        <InputLabel>Document Type</InputLabel>
                        <Select
                            value={typeFilter}
                            label="Document Type"
                            onChange={(e) => { setTypeFilter(e.target.value); }}
                        >
                            <MenuItem value="all">All Types</MenuItem>
                            <MenuItem value="FIR">FIR</MenuItem>
                            <MenuItem value="witness_statement">Witness Statement</MenuItem>
                            <MenuItem value="police_report">Police Report</MenuItem>
                            <MenuItem value="contract">Contract</MenuItem>
                            <MenuItem value="other">Other</MenuItem>
                        </Select>
                    </FormControl>
                    <Typography variant="body2" color="text.secondary">
                        {selectedDocs.length} selected (Minimum 2 required)
                    </Typography>
                </Stack>

                <TableContainer sx={{ maxHeight: 500, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                    <Table stickyHeader size="medium">
                        <TableHead>
                            <TableRow>
                                <TableCell padding="checkbox" sx={{ bgcolor: 'background.paper' }}>
                                    <Checkbox
                                        color="primary"
                                        indeterminate={isIndeterminate}
                                        checked={isAllSelected}
                                        onChange={handleSelectAllClick}
                                        disabled={selectableCount === 0}
                                    />
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold', bgcolor: 'background.paper' }}>
                                    File Name
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold', bgcolor: 'background.paper' }}>
                                    Document Type
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold', bgcolor: 'background.paper' }}>
                                    Status
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold', bgcolor: 'background.paper' }} align="right">
                                    Pages
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredDocs.length > 0 ? (
                                filteredDocs.map((doc) => {
                                    const isItemSelected = isSelected(doc.documentId);
                                    const isSelectable = doc.status !== 'failed' && doc.status !== 'pendingDeletion';

                                    return (
                                        <Tooltip
                                            key={doc.documentId}
                                            title={
                                                <Box sx={{ p: 1, maxWidth: 300 }}>
                                                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                                                        Preview (Pages: {doc.pageCount})
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {doc.extractedTextPreview
                                                            ? doc.extractedTextPreview.substring(0, 200) +
                                                            (doc.extractedTextPreview.length > 200 ? '...' : '')
                                                            : 'No text preview available.'}
                                                    </Typography>
                                                </Box>
                                            }
                                            placement="right"
                                            arrow
                                        >
                                            <TableRow
                                                hover
                                                onClick={() => { handleCheckboxClick(doc); }}
                                                role="checkbox"
                                                aria-checked={isItemSelected}
                                                tabIndex={-1}
                                                selected={isItemSelected}
                                                sx={{
                                                    cursor: isSelectable ? 'pointer' : 'not-allowed',
                                                    opacity: isSelectable ? 1 : 0.6,
                                                }}
                                            >
                                                <TableCell padding="checkbox">
                                                    <Checkbox
                                                        color="primary"
                                                        checked={isItemSelected}
                                                        disabled={!isSelectable}
                                                    />
                                                </TableCell>
                                                <TableCell component="th" scope="row">
                                                    <Typography variant="body2" fontWeight={500}>
                                                        {doc.fileName}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {doc.documentType
                                                            ? doc.documentType.replace('_', ' ').toUpperCase()
                                                            : 'N/A'}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <StatusBadge status={doc.status} />
                                                </TableCell>
                                                <TableCell align="right">
                                                    <Typography variant="body2" color="text.secondary">
                                                        {doc.pageCount}
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        </Tooltip>
                                    );
                                })
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            No documents found matching the criteria.
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                {hasTriedProceeding && !validSelection && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                        You must select at least two valid documents to perform a contradiction analysis.
                    </Alert>
                )}

                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleProceed}
                        disabled={!validSelection}
                    >
                        Analyze Selected Documents ({selectedDocs.length})
                    </Button>
                </Box>
            </CardContent>
        </Card>
    );
};