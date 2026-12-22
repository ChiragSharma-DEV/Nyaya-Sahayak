import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Tooltip from '@mui/material/Tooltip';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';

import AddIcon from '@mui/icons-material/Add';
import VerifiedIcon from '@mui/icons-material/Verified';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import EditIcon from '@mui/icons-material/Edit';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

import { Precedent } from '../types/precedent.types';

export interface Citation extends Precedent {
    isVerified?: boolean;
}

interface CitationPanelProps {
    citations: Citation[];
    onUpdateCitations: (newCitations: Citation[]) => void;
    onInsertToEditor: (formattedCitation: string) => void;
}

export const CitationPanel: React.FC<CitationPanelProps> = ({
    citations,
    onUpdateCitations,
    onInsertToEditor
}) => {
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [formatStyle, setFormatStyle] = useState<'Standard' | 'Bluebook' | 'OSCOLA'>('Standard');

    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [editingCitation, setEditingCitation] = useState<Partial<Citation> | null>(null);

    const handleToggleExpand = (id: string) => {
        setExpandedId(prev => prev === id ? null : id);
    };

    const verifyCitation = (id: string) => {
        const updated = citations.map(c =>
            c.id === id ? { ...c, isVerified: true } : c
        );
        onUpdateCitations(updated);
    };

    const getFormattedCitation = (citation: Citation) => {
        const dateStr = citation.date || '';
        switch (formatStyle) {
            case 'Bluebook':
                return `${citation.title}, ${citation.court} (${dateStr.substring(0, 4)})`;
            case 'OSCOLA':
                return `${citation.title} [${dateStr.substring(0, 4)}] ${citation.court}`;
            case 'Standard':
            default:
                return `**${citation.title}** (${citation.court}, ${dateStr})`;
        }
    };

    const handleInsert = (citation: Citation) => {
        onInsertToEditor(getFormattedCitation(citation));
    };

    const handleOpenEdit = (citation?: Citation) => {
        if (citation) {
            setEditingCitation(citation);
        } else {
            setEditingCitation({ title: '', court: '', date: '', summary: '' });
        }
        setEditDialogOpen(true);
    };

    const handleSaveEdit = () => {
        if (!editingCitation?.title || !editingCitation?.summary) return;

        if (editingCitation.id) {
            // Update existing
            const updated = citations.map(c =>
                c.id === editingCitation.id ? { ...c, ...editingCitation } as Citation : c
            );
            onUpdateCitations(updated);
        } else {
            // Add new
            const newCitation: Citation = {
                id: `cit-${Date.now()}`,
                title: editingCitation.title!,
                court: editingCitation.court ?? 'Unknown Court',
                date: (editingCitation.date ?? new Date().toISOString().split('T')[0]) as string,
                summary: editingCitation.summary ?? '',
                isVerified: false
            };
            onUpdateCitations([newCitation, ...citations]);
        }
        setEditDialogOpen(false);
    };

    return (
        <Card variant="outlined" sx={{ height: '700px', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider', bgcolor: 'primary.50' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6" color="primary.main">
                        Citations ({citations.length})
                    </Typography>
                    <Tooltip title="Add New Citation">
                        <IconButton aria-label="Add new citation" onClick={() => handleOpenEdit()} color="primary" size="small">
                            <AddIcon />
                        </IconButton>
                    </Tooltip>
                </Stack>

                <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography variant="body2" color="text.secondary">Format:</Typography>
                    <Select
                        size="small"
                        value={formatStyle}
                        onChange={(e) => setFormatStyle(e.target.value as any)}
                        sx={{ flex: 1, bgcolor: 'background.paper', height: 32 }}
                    >
                        <MenuItem value="Standard">Standard</MenuItem>
                        <MenuItem value="Bluebook">Bluebook</MenuItem>
                        <MenuItem value="OSCOLA">OSCOLA</MenuItem>
                    </Select>
                </Stack>
            </Box>

            {/* List */}
            <Box sx={{ flex: 1, overflowY: 'auto', p: 1 }}>
                {citations.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 4 }}>
                        No citations added yet.
                    </Typography>
                ) : (
                    <Stack spacing={1}>
                        {citations.map((citation) => (
                            <Card key={citation.id} variant="outlined" sx={{ bgcolor: 'background.default' }}>
                                <Box sx={{ p: 1.5 }}>
                                    <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
                                        <Box sx={{ flex: 1, mr: 1, cursor: 'pointer' }} onClick={() => handleToggleExpand(citation.id)}>
                                            <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                {citation.title}
                                                {citation.isVerified ? (
                                                    <Tooltip title="Verified Legal Citation">
                                                        <VerifiedIcon color="success" sx={{ fontSize: 16 }} />
                                                    </Tooltip>
                                                ) : (
                                                    <Tooltip title="Unverified Citation">
                                                        <HelpOutlineIcon color="warning" sx={{ fontSize: 16 }} />
                                                    </Tooltip>
                                                )}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {citation.court} • {(citation.date || '').substring(0, 4)}
                                            </Typography>
                                        </Box>
                                        <IconButton
                                            aria-label="Toggle citation details"
                                            size="small"
                                            onClick={() => handleToggleExpand(citation.id)}
                                            sx={{ transform: expandedId === citation.id ? 'rotate(180deg)' : 'none', transition: '0.2s' }}
                                        >
                                            <ExpandMoreIcon fontSize="small" />
                                        </IconButton>
                                    </Stack>

                                    <Collapse in={expandedId === citation.id}>
                                        <Box sx={{ mt: 1.5 }}>
                                            <Divider sx={{ mb: 1.5 }} />
                                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                                {citation.summary}
                                            </Typography>

                                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    startIcon={<ContentCopyIcon />}
                                                    onClick={() => handleInsert(citation)}
                                                    sx={{ flex: 1 }}
                                                >
                                                    Insert
                                                </Button>
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    startIcon={<EditIcon />}
                                                    onClick={() => handleOpenEdit(citation)}
                                                    sx={{ flex: 1 }}
                                                >
                                                    Edit
                                                </Button>
                                                {!citation.isVerified && (
                                                    <Button
                                                        size="small"
                                                        variant="contained"
                                                        color="success"
                                                        onClick={() => verifyCitation(citation.id)}
                                                        sx={{ width: '100%', mt: 1 }}
                                                    >
                                                        Verify Citation
                                                    </Button>
                                                )}
                                            </Stack>
                                        </Box>
                                    </Collapse>
                                </Box>
                            </Card>
                        ))}
                    </Stack>
                )}
            </Box>

            {/* Edit Dialog */}
            <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} fullWidth maxWidth="sm">
                <DialogTitle>{editingCitation?.id ? 'Edit Citation' : 'Add New Citation'}</DialogTitle>
                <DialogContent dividers>
                    <Stack spacing={3} sx={{ mt: 1 }}>
                        <TextField
                            label="Case Title"
                            fullWidth
                            required
                            value={editingCitation?.title || ''}
                            onChange={(e) => setEditingCitation(prev => ({ ...prev, title: e.target.value }))}
                        />
                        <Stack direction="row" spacing={2}>
                            <TextField
                                label="Court"
                                fullWidth
                                value={editingCitation?.court || ''}
                                onChange={(e) => setEditingCitation(prev => ({ ...prev, court: e.target.value }))}
                            />
                            <TextField
                                label="Date/Year"
                                fullWidth
                                type="date"
                                InputLabelProps={{ shrink: true }}
                                value={editingCitation?.date || ''}
                                onChange={(e) => setEditingCitation(prev => ({ ...prev, date: e.target.value }))}
                            />
                        </Stack>
                        <TextField
                            label="Summary / Holding"
                            fullWidth
                            required
                            multiline
                            rows={4}
                            value={editingCitation?.summary || ''}
                            onChange={(e) => setEditingCitation(prev => ({ ...prev, summary: e.target.value }))}
                        />
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
                    <Button
                        onClick={handleSaveEdit}
                        variant="contained"
                        disabled={!editingCitation?.title || !editingCitation?.summary}
                    >
                        Save Citation
                    </Button>
                </DialogActions>
            </Dialog>
        </Card>
    );
};

export default CitationPanel;
