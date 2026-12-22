import AddIcon from '@mui/icons-material/Add';
import DescriptionIcon from '@mui/icons-material/Description';
import SearchIcon from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import React, { useState } from 'react';

import { MOCK_PRECEDENTS } from '../types/precedent.types';

import type { Precedent } from '../types/precedent.types';

interface PrecedentSelectorProps {
    onBack?: () => void;
    onProceed: (selectedPrecedents: Precedent[]) => void;
}

export const PrecedentSelector: React.FC<PrecedentSelectorProps> = ({ onBack, onProceed }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [precedents, setPrecedents] = useState<Precedent[]>(MOCK_PRECEDENTS);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    const [manualDialogOpen, setManualDialogOpen] = useState(false);
    const [manualEntry, setManualEntry] = useState<Partial<Precedent>>({
        title: '', court: '', date: '', summary: ''
    });

    const handleToggleSelect = (id: string) => {
        const newSelected = new Set(selectedIds);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedIds(newSelected);
    };

    const filteredPrecedents = precedents.filter(p =>
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.summary.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleAddManual = () => {
        if (!manualEntry.title || !manualEntry.summary) return;

        const newPrecedent: Precedent = {
            id: `manual-${Date.now()}`,
            title: manualEntry.title || 'Untitled Case',
            court: manualEntry.court || 'Unknown Court',
            date: manualEntry.date || (new Date().toISOString().split('T')[0] as string),
            summary: manualEntry.summary || '',
            relevanceScore: 1.0 // Manual entries are assumed highly relevant
        };

        setPrecedents([newPrecedent, ...precedents]);
        setSelectedIds(prev => new Set(prev).add(newPrecedent.id));
        setManualDialogOpen(false);
        setManualEntry({ title: '', court: '', date: '', summary: '' });
    };

    const handleProceed = () => {
        const selected = precedents.filter(p => selectedIds.has(p.id));
        onProceed(selected);
    };

    return (
        <Box>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h6">Suggested Precedents</Typography>
                <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => { setManualDialogOpen(true); }}
                >
                    Add Manual Precedent
                </Button>
            </Stack>

            <TextField
                fullWidth
                variant="outlined"
                placeholder="Search precedents by title or keyword..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); }}
                sx={{ mb: 4 }}
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                            <SearchIcon />
                        </InputAdornment>
                    ),
                }}
            />

            <Grid container spacing={3} sx={{ mb: 4 }}>
                {filteredPrecedents.length === 0 ? (
                    <Grid item xs={12}>
                        <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                            No precedents found matching your search. Try adding a manual precedent.
                        </Typography>
                    </Grid>
                ) : (
                    filteredPrecedents.map((precedent) => (
                        <Grid item xs={12} key={precedent.id}>
                            <Card
                                variant="outlined"
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'row',
                                    borderColor: selectedIds.has(precedent.id) ? 'primary.main' : 'divider',
                                    bgcolor: selectedIds.has(precedent.id) ? 'primary.50' : 'background.paper'
                                }}
                            >
                                <Box sx={{ p: 2, display: 'flex', alignItems: 'flex-start' }}>
                                    <Checkbox
                                        checked={selectedIds.has(precedent.id)}
                                        onChange={() => { handleToggleSelect(precedent.id); }}
                                        color="primary"
                                    />
                                </Box>
                                <Box sx={{ flex: 1, p: 2, pl: 0 }}>
                                    <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                                        <DescriptionIcon fontSize="small" color="action" />
                                        <Typography variant="subtitle1" fontWeight="bold">
                                            {precedent.title}
                                        </Typography>
                                    </Stack>

                                    <Typography variant="body2" color="text.secondary" gutterBottom>
                                        {precedent.court} • {precedent.date}
                                        {precedent.relevanceScore && ` • Relevance: ${Math.round(precedent.relevanceScore * 100)}%`}
                                    </Typography>

                                    <Typography variant="body2" sx={{ mt: 1.5, mb: precedent.url ? 1.5 : 0 }}>
                                        {precedent.summary}
                                    </Typography>

                                    {precedent.url && (
                                        <Link href={precedent.url} target="_blank" rel="noopener" variant="body2">
                                            Read Full Case
                                        </Link>
                                    )}
                                </Box>
                            </Card>
                        </Grid>
                    ))
                )}
            </Grid>

            <Stack direction="row" spacing={2} justifyContent="flex-end">
                {onBack && (
                    <Button variant="outlined" color="inherit" onClick={onBack}>
                        Back to Facts
                    </Button>
                )}
                <Button
                    variant="contained"
                    color="primary"
                    onClick={handleProceed}
                    disabled={selectedIds.size === 0}
                >
                    Generate Draft ({selectedIds.size} selected)
                </Button>
            </Stack>

            <Dialog open={manualDialogOpen} onClose={() => { setManualDialogOpen(false); }} maxWidth="sm" fullWidth>
                <DialogTitle>Add Manual Precedent</DialogTitle>
                <DialogContent dividers>
                    <Stack spacing={3} sx={{ mt: 1 }}>
                        <TextField
                            label="Case Title"
                            fullWidth
                            required
                            value={manualEntry.title}
                            onChange={(e) => { setManualEntry({ ...manualEntry, title: e.target.value }); }}
                            placeholder="e.g. State vs. ABC (2022)"
                        />
                        <Stack direction="row" spacing={2}>
                            <TextField
                                label="Court"
                                fullWidth
                                value={manualEntry.court}
                                onChange={(e) => { setManualEntry({ ...manualEntry, court: e.target.value }); }}
                            />
                            <TextField
                                label="Date/Year"
                                fullWidth
                                type="date"
                                InputLabelProps={{ shrink: true }}
                                value={manualEntry.date}
                                onChange={(e) => { setManualEntry({ ...manualEntry, date: e.target.value }); }}
                            />
                        </Stack>
                        <TextField
                            label="Summary / Holding"
                            fullWidth
                            required
                            multiline
                            rows={4}
                            value={manualEntry.summary}
                            onChange={(e) => { setManualEntry({ ...manualEntry, summary: e.target.value }); }}
                            placeholder="Briefly describe the relevant holding of the case..."
                        />
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => { setManualDialogOpen(false); }}>Cancel</Button>
                    <Button
                        onClick={handleAddManual}
                        variant="contained"
                        disabled={!manualEntry.title || !manualEntry.summary}
                    >
                        Add Precedent
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default PrecedentSelector;
