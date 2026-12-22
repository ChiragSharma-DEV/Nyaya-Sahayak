import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React, { useState } from 'react';

import { CitationDisplay } from './CitationDisplay';

import type { LegalCase } from '../types';

interface ResultsListProps {
    results: LegalCase[];
    query: string;
    totalCount: number;
    selectedIds: string[];
    onToggleSelection: (id: string) => void;
    onToggleAll: () => void;
    isAllSelected: boolean;
    isExporting: boolean;
}

// Helper to escape regex special characters
const escapeRegExp = (string: string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

// Helper to highlight search query terms in text
const HighlightedText: React.FC<{ text: string; query: string }> = ({ text, query }) => {
    if (!query.trim()) return <>{text}</>;

    const escapedQuery = escapeRegExp(query);
    const parts = text.split(new RegExp(`(${escapedQuery})`, 'gi'));
    return (
        <>
            {parts.map((part, i) =>
                part.toLowerCase() === query.toLowerCase() ? (
                    <Box component="span" key={i} sx={{ bgcolor: 'warning.light', color: 'warning.contrastText', px: 0.5, borderRadius: 0.5 }}>
                        {part}
                    </Box>
                ) : (
                    part
                )
            )}
        </>
    );
};

const ResultCard: React.FC<{
    result: LegalCase;
    query: string;
    selected: boolean;
    onToggle: () => void;
    disabled?: boolean;
}> = ({ result, query, selected, onToggle, disabled }) => {
    const [expanded, setExpanded] = useState(false);

    const getRelevanceColor = (score: number) => {
        if (score >= 80) return 'success';
        if (score >= 50) return 'warning';
        return 'error';
    };

    const relevanceColor = getRelevanceColor(result.relevanceScore);

    const displaySummary = expanded
        ? result.fullText
        : result.summary.length > 200
            ? `${result.summary.substring(0, 200)}...`
            : result.summary;

    return (
        <Card variant="outlined" sx={{
            mb: 2,
            transition: 'background-color 0.2s ease',
            '&:hover': { borderColor: 'primary.main', boxShadow: 1 },
            ...(selected && { borderColor: 'primary.main', bgcolor: 'action.selected' })
        }}>
            <CardContent sx={{ position: 'relative' }}>
                <Box sx={{ position: 'absolute', top: 12, left: 12 }}>
                    <Checkbox
                        checked={selected}
                        onChange={onToggle}
                        color="primary"
                        disabled={disabled}
                        inputProps={{ 'aria-label': `Select case ${result.caseName}` }}
                    />
                </Box>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2} sx={{ mb: 1, ml: 5 }}>
                    <Box>
                        <Typography variant="h6" component="h2" sx={{ fontWeight: 600 }}>
                            <HighlightedText text={result.caseName} query={query} />
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {result.court} • {new Date(result.date).toLocaleDateString()}
                        </Typography>
                    </Box>
                    <Box sx={{ minWidth: 100, textAlign: 'right' }}>
                        <Typography variant="caption" sx={{ display: 'block', mb: 0.5 }}>
                            Relevance: {result.relevanceScore}%
                        </Typography>
                        <LinearProgress
                            variant="determinate"
                            value={result.relevanceScore}
                            color={relevanceColor}
                            sx={{ height: 6, borderRadius: 3 }}
                        />
                    </Box>
                </Stack>

                <CitationDisplay result={result} />

                <Box sx={{ mb: 2 }}>
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1 }}>
                        <Chip label={result.caseType} size="small" variant="outlined" />
                        {result.sections.map(sec => (
                            <Chip key={sec} label={sec} size="small" color="default" />
                        ))}
                    </Stack>
                </Box>

                <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                    <HighlightedText text={displaySummary} query={query} />
                </Typography>
            </CardContent>
            <CardActions sx={{ px: 2, pb: 2, pt: 0 }}>
                <Button size="small" onClick={() => { setExpanded(!expanded); }}>
                    {expanded ? 'Show Less' : 'Read More'}
                </Button>
            </CardActions>
        </Card>
    );
};

export const ResultsList: React.FC<ResultsListProps> = ({
    results,
    query,
    totalCount,
    selectedIds,
    onToggleSelection,
    onToggleAll,
    isAllSelected,
    isExporting
}) => {
    if (totalCount === 0) {
        return (
            <Card variant="outlined" sx={{ textAlign: 'center', py: 8, bgcolor: 'background.default' }}>
                <Typography variant="h6" color="text.secondary">
                    No results matched your query.
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Try adjusting your search terms or relaxing advanced filters.
                </Typography>
            </Card>
        );
    }

    return (
        <Box>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                    Showing {results.length} of {totalCount} result{totalCount !== 1 ? 's' : ''}
                </Typography>
                <FormControlLabel
                    control={
                        <Checkbox
                            checked={isAllSelected && totalCount > 0}
                            indeterminate={selectedIds.length > 0 && !isAllSelected}
                            onChange={onToggleAll}
                            color="primary"
                            size="small"
                            disabled={isExporting}
                            inputProps={{ 'aria-label': `Select all ${totalCount} filtered results` }}
                        />
                    }
                    label={<Typography variant="body2" sx={{ fontWeight: 600 }}>Select All ({totalCount} Results)</Typography>}
                />
            </Stack>

            <Stack spacing={0}>
                {results.map(result => (
                    <ResultCard
                        key={result.id}
                        result={result}
                        query={query}
                        selected={selectedIds.includes(result.id)}
                        onToggle={() => { onToggleSelection(result.id); }}
                        disabled={isExporting}
                    />
                ))}
            </Stack>
        </Box>
    );
};
