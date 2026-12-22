import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Slider from '@mui/material/Slider';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import React from 'react';

import type { AdvancedSearchFilters } from '../types';

interface AdvancedFiltersProps {
    filters: AdvancedSearchFilters;
    onChange: (filters: AdvancedSearchFilters) => void;
}

const COURTS = ['All Courts', 'Supreme Court', 'High Court', 'District Court'];
const LEGAL_SECTIONS = ['IPC', 'BNS', 'CrPC', 'BNSS', 'Evidence Act', 'BSA'];
const CASE_TYPES = ['Criminal', 'Civil', 'Constitutional', 'Corporate', 'Family', 'Other'];

export const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({ filters, onChange }) => {
    const updateFilter = <K extends keyof AdvancedSearchFilters>(key: K, value: AdvancedSearchFilters[K]) => {
        onChange({ ...filters, [key]: value });
    };

    const handleCourtChange = (val: string) => {
        updateFilter('court', val);
    };

    const handleDateChange = (type: 'from' | 'to', val: string) => {
        let { from, to } = filters.dateRange;
        if (type === 'from') from = val || null;
        if (type === 'to') to = val || null;

        // Auto-fix invalid ranges
        if (from && to && from > to) {
            if (type === 'from') to = from;
            else from = to;
        }

        updateFilter('dateRange', { from, to });
    };

    const handleSectionsChange = (val: string[]) => {
        updateFilter('sections', typeof val === 'string' ? (val as string).split(',') : val);
    };

    const handleCaseTypesChange = (val: string[]) => {
        updateFilter('caseTypes', typeof val === 'string' ? (val as string).split(',') : val);
    };

    const handleSliderChange = (_: Event, newValue: number | number[]) => {
        updateFilter('relevanceThreshold', newValue as number);
    };

    // Generate active chips
    const activeChips: { label: string; onDelete: () => void }[] = [];

    if (filters.court && filters.court !== 'All Courts') {
        activeChips.push({
            label: `Court: ${filters.court}`,
            onDelete: () => { handleCourtChange('All Courts'); }
        });
    }

    if (filters.dateRange.from || filters.dateRange.to) {
        const fromStr = filters.dateRange.from ?? 'Any';
        const toStr = filters.dateRange.to ?? 'Any';
        activeChips.push({
            label: `Date: ${fromStr} to ${toStr}`,
            onDelete: () => { updateFilter('dateRange', { from: null, to: null }); }
        });
    }

    filters.sections.forEach(sec => {
        activeChips.push({
            label: `Section: ${sec}`,
            onDelete: () => { handleSectionsChange(filters.sections.filter(s => s !== sec)); }
        });
    });

    filters.caseTypes.forEach(ct => {
        activeChips.push({
            label: `Type: ${ct}`,
            onDelete: () => { handleCaseTypesChange(filters.caseTypes.filter(c => c !== ct)); }
        });
    });

    if (filters.relevanceThreshold !== 50) {
        activeChips.push({
            label: `Relevance: >${String(filters.relevanceThreshold)}%`,
            onDelete: () => { updateFilter('relevanceThreshold', 50); }
        });
    }

    return (
        <Box sx={{ mt: 3, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                Advanced Filters
            </Typography>

            <Stack spacing={3}>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                    {/* Court Filter */}
                    <FormControl fullWidth size="small">
                        <InputLabel id="court-select-label">Court</InputLabel>
                        <Select
                            labelId="court-select-label"
                            value={filters.court}
                            label="Court"
                            onChange={(e) => { handleCourtChange(e.target.value); }}
                        >
                            {COURTS.map(c => (
                                <MenuItem key={c} value={c}>{c}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    {/* Date Range */}
                    <TextField
                        label="From Date"
                        type="date"
                        size="small"
                        fullWidth
                        value={filters.dateRange.from ?? ''}
                        onChange={(e) => { handleDateChange('from', e.target.value); }}
                        InputLabelProps={{ shrink: true }}
                    />
                    <TextField
                        label="To Date"
                        type="date"
                        size="small"
                        fullWidth
                        value={filters.dateRange.to ?? ''}
                        onChange={(e) => { handleDateChange('to', e.target.value); }}
                        InputLabelProps={{ shrink: true }}
                    />
                </Stack>

                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                    {/* Legal Sections */}
                    <FormControl fullWidth size="small">
                        <InputLabel id="sections-select-label">Legal Sections</InputLabel>
                        <Select
                            labelId="sections-select-label"
                            multiple
                            value={filters.sections}
                            label="Legal Sections"
                            onChange={(e) => { handleSectionsChange(e.target.value as string[]); }}
                            renderValue={(selected) => selected.join(', ')}
                        >
                            {LEGAL_SECTIONS.map(s => (
                                <MenuItem key={s} value={s}>{s}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    {/* Case Types */}
                    <FormControl fullWidth size="small">
                        <InputLabel id="casetype-select-label">Case Types</InputLabel>
                        <Select
                            labelId="casetype-select-label"
                            multiple
                            value={filters.caseTypes}
                            label="Case Types"
                            onChange={(e) => { handleCaseTypesChange(e.target.value as string[]); }}
                            renderValue={(selected) => selected.join(', ')}
                        >
                            {CASE_TYPES.map(c => (
                                <MenuItem key={c} value={c}>{c}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Stack>

                {/* Relevance Threshold Slider */}
                <Box sx={{ px: 1 }}>
                    <Typography id="relevance-slider" gutterBottom variant="body2" color="text.secondary">
                        Minimum Relevance Score
                    </Typography>
                    <Slider
                        value={filters.relevanceThreshold}
                        onChange={handleSliderChange}
                        aria-labelledby="relevance-slider"
                        valueLabelDisplay="auto"
                        step={5}
                        marks
                        min={0}
                        max={100}
                        size="small"
                    />
                </Box>

                {/* Active Filter Chips */}
                {activeChips.length > 0 && (
                    <Box sx={{ pt: 1 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                            Active Filters:
                        </Typography>
                        <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1}>
                            {activeChips.map((chip) => (
                                <Chip
                                    key={chip.label}
                                    label={chip.label}
                                    onDelete={chip.onDelete}
                                    size="small"
                                    color="primary"
                                    variant="outlined"
                                />
                            ))}
                        </Stack>
                    </Box>
                )}
            </Stack>
        </Box>
    );
};
