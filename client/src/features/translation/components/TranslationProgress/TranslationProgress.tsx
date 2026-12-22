import React, { useEffect, useRef } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Stack,
    LinearProgress,
    Button,
    CircularProgress,
    Chip,
} from '@mui/material';
import CancelIcon from '@mui/icons-material/Cancel';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

import { SideBySideView, TextSegment } from '../SideBySideView';
import { TranslationExportBar } from '../TranslationExportBar';

export type TranslationStatus = 'idle' | 'translating' | 'completed' | 'error';

export interface TranslationResult {
    translatedText: string;
    confidence: number;
    timeTakenMs: number;
    wordCount: number;
    segments?: TextSegment[];
}

interface TranslationProgressProps {
    status: TranslationStatus;
    progress: number; // 0-100
    estimatedSeconds: number;
    result?: TranslationResult;
    onCancel: () => void;
    sourceText: string;
    sourceLangLabel?: string;
    targetLangLabel?: string;
}

export const TranslationProgress: React.FC<TranslationProgressProps> = ({
    status,
    progress,
    estimatedSeconds,
    result,
    onCancel,
    sourceText,
    sourceLangLabel = 'Original',
    targetLangLabel = 'Translation',
}) => {
    const resultRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (status === 'completed' && resultRef.current) {
            resultRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [status]);

    if (status === 'idle') return null;

    return (
        <Box sx={{ mt: 2 }}>
            {/* Progress Indicator */}
            {status === 'translating' && (
                <Card variant="outlined" sx={{ mb: 2 }}>
                    <CardContent>
                        <Stack spacing={2}>
                            <Stack direction="row" alignItems="center" spacing={2}>
                                <CircularProgress size={24} />
                                <Typography variant="subtitle1" fontWeight={600}>
                                    Translating document...
                                </Typography>
                            </Stack>
                            <LinearProgress variant="determinate" value={progress} sx={{ borderRadius: 2, height: 8 }} />
                            <Stack direction="row" justifyContent="space-between">
                                <Typography variant="body2" color="text.secondary">
                                    {Math.round(progress)}% complete
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    ~{estimatedSeconds}s remaining
                                </Typography>
                            </Stack>
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <Button
                                    variant="outlined"
                                    color="error"
                                    size="small"
                                    startIcon={<CancelIcon />}
                                    onClick={onCancel}
                                >
                                    Cancel Translation
                                </Button>
                            </Box>
                        </Stack>
                    </CardContent>
                </Card>
            )}

            {/* Error State */}
            {status === 'error' && (
                <Card variant="outlined" sx={{ mb: 2, borderColor: 'error.main' }}>
                    <CardContent>
                        <Stack direction="row" spacing={2} alignItems="center">
                            <ErrorOutlineIcon color="error" />
                            <Typography color="error.main" fontWeight={500}>
                                Translation failed. Please try again.
                            </Typography>
                        </Stack>
                    </CardContent>
                </Card>
            )}

            {/* Completed Result */}
            {status === 'completed' && result && (
                <Box ref={resultRef}>
                    {/* Summary chips */}
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }} flexWrap="wrap">
                        <Typography variant="h6">Translation Result</Typography>
                        <Chip
                            label={`${Math.round(result.confidence * 100)}% avg. confidence`}
                            color={result.confidence >= 0.8 ? 'success' : result.confidence >= 0.5 ? 'warning' : 'error'}
                            size="small"
                        />
                        <Chip label={`${result.wordCount} words`} size="small" variant="outlined" />
                        <Chip label={`${result.timeTakenMs}ms`} size="small" variant="outlined" />
                    </Stack>

                    {/* Side-by-side view with line-by-line segments */}
                    {result.segments && result.segments.length > 0 ? (
                        <SideBySideView
                            segments={result.segments}
                            sourceLangLabel={sourceLangLabel}
                            targetLangLabel={targetLangLabel}
                            overallConfidence={result.confidence}
                        />
                    ) : (
                        // Fallback plain view if no segments
                        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                            <Card variant="outlined">
                                <CardContent>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        {sourceLangLabel}
                                    </Typography>
                                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', lineHeight: 1.8 }}>
                                        {sourceText}
                                    </Typography>
                                </CardContent>
                            </Card>
                            <Card variant="outlined" sx={{ borderColor: 'primary.light', bgcolor: 'primary.50' }}>
                                <CardContent>
                                    <Typography variant="subtitle2" color="primary.main" gutterBottom>
                                        {targetLangLabel}
                                    </Typography>
                                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>
                                        {result.translatedText}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Box>
                    )}

                    {/* Export bar — copy + export buttons */}
                    <TranslationExportBar
                        originalText={sourceText}
                        translatedText={result.translatedText}
                        segments={result.segments}
                        sourceLangLabel={sourceLangLabel}
                        targetLangLabel={targetLangLabel}
                    />
                </Box>
            )}
        </Box>
    );
};
