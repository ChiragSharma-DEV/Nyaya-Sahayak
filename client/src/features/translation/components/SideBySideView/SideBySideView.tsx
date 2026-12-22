import React, { useRef, useCallback } from 'react';
import {
    Box,
    Typography,
    Tooltip,
    Stack,
    Chip,
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import GavelIcon from '@mui/icons-material/Gavel';

// Legal terms commonly preserved in translation that should be highlighted
const LEGAL_TERMS = [
    'FIR', 'IPC', 'BNS', 'CrPC', 'CPC', 'PIL', 'HC', 'SC', 'Habeas Corpus',
    'Mens Rea', 'Sub Judice', 'Prima Facie', 'Amicus Curiae', 'Suo Motu',
    'Affidavit', 'Injunction', 'Mandamus', 'Certiorari', 'Estoppel',
    'Bail', 'Cognizable', 'Non-Cognizable', 'Anticipatory',
];

export interface TextSegment {
    lineNumber: number;
    originalText: string;
    translatedText: string;
    confidence: number; // 0-1
}

interface ConfidenceBadgeProps {
    confidence: number;
}

const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({ confidence }) => {
    const pct = Math.round(confidence * 100);

    if (confidence >= 0.8) {
        return (
            <Tooltip title={`High confidence: ${pct}%`} placement="top">
                <CheckCircleIcon
                    sx={{ fontSize: 14, color: 'success.main', flexShrink: 0, cursor: 'help' }}
                />
            </Tooltip>
        );
    } else if (confidence >= 0.5) {
        return (
            <Tooltip
                title={`Medium confidence: ${pct}% — review recommended`}
                placement="top"
            >
                <WarningAmberIcon
                    sx={{ fontSize: 14, color: 'warning.main', flexShrink: 0, cursor: 'help' }}
                />
            </Tooltip>
        );
    }
    return (
        <Tooltip
            title={`Low confidence: ${pct}% — manual review required`}
            placement="top"
        >
            <ErrorIcon
                sx={{ fontSize: 14, color: 'error.main', flexShrink: 0, cursor: 'help' }}
            />
        </Tooltip>
    );
};

/** Wraps legal terms in a highlighted span */
function highlightLegalTerms(text: string): React.ReactNode[] {
    if (!text) return [text];
    const pattern = new RegExp(`\\b(${LEGAL_TERMS.join('|')})\\b`, 'gi');
    const parts = text.split(pattern);
    return parts.map((part, i) => {
        const isLegal = LEGAL_TERMS.some((t) => t.toLowerCase() === part.toLowerCase());
        if (isLegal) {
            return (
                <Tooltip key={i} title="Legal term preserved from source" placement="top">
                    <Box
                        component="mark"
                        sx={{
                            bgcolor: 'warning.100',
                            color: 'warning.dark',
                            borderRadius: '2px',
                            px: 0.3,
                            fontWeight: 600,
                            cursor: 'help',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 0.3,
                        }}
                    >
                        <GavelIcon sx={{ fontSize: 11 }} />
                        {part}
                    </Box>
                </Tooltip>
            );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
    });
}

interface SegmentRowProps {
    segment: TextSegment;
}

const SegmentRow: React.FC<SegmentRowProps> = ({ segment }) => {
    const confidencePct = Math.round(segment.confidence * 100);
    const confidenceColor =
        segment.confidence >= 0.8
            ? 'success.main'
            : segment.confidence >= 0.5
                ? 'warning.main'
                : 'error.main';

    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: '36px 1fr 1fr',
                gap: 0,
                borderBottom: '1px solid',
                borderColor: 'divider',
                '&:last-child': { borderBottom: 'none' },
                '&:hover': { bgcolor: 'action.hover' },
                transition: 'background-color 0.15s',
            }}
        >
            {/* Line Number */}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                    pt: 1.5,
                    bgcolor: 'grey.50',
                    borderRight: '1px solid',
                    borderColor: 'divider',
                }}
            >
                <Typography
                    variant="caption"
                    sx={{ color: 'text.disabled', fontFamily: 'monospace', userSelect: 'none' }}
                >
                    {segment.lineNumber}
                </Typography>
            </Box>

            {/* Original Text */}
            <Box
                sx={{
                    p: 1.5,
                    borderRight: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                }}
            >
                <Typography
                    variant="body2"
                    sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, fontFamily: 'monospace' }}
                >
                    {segment.originalText || <span style={{ color: '#aaa' }}>(empty line)</span>}
                </Typography>
            </Box>

            {/* Translated Text + Confidence */}
            <Box
                sx={{
                    p: 1.5,
                    bgcolor: segment.confidence < 0.5 ? 'error.50' : segment.confidence < 0.8 ? 'warning.50' : 'background.paper',
                    transition: 'background-color 0.2s',
                }}
            >
                <Stack direction="row" alignItems="flex-start" spacing={0.5}>
                    <Box sx={{ flex: 1 }}>
                        <Typography
                            variant="body2"
                            sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}
                        >
                            {segment.translatedText
                                ? highlightLegalTerms(segment.translatedText)
                                : <span style={{ color: '#aaa' }}>(empty line)</span>}
                        </Typography>
                    </Box>
                    {segment.translatedText && (
                        <Tooltip
                            title={`Segment confidence: ${confidencePct}%`}
                            placement="top-end"
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 0.3,
                                    flexShrink: 0,
                                    mt: 0.3,
                                    px: 0.5,
                                    py: 0.1,
                                    borderRadius: 1,
                                    border: '1px solid',
                                    borderColor: confidenceColor,
                                    cursor: 'help',
                                }}
                            >
                                <ConfidenceBadge confidence={segment.confidence} />
                                <Typography
                                    variant="caption"
                                    sx={{ color: confidenceColor, fontWeight: 600, lineHeight: 1 }}
                                >
                                    {confidencePct}%
                                </Typography>
                            </Box>
                        </Tooltip>
                    )}
                </Stack>
            </Box>
        </Box>
    );
};

export interface SideBySideViewProps {
    segments: TextSegment[];
    sourceLangLabel: string;
    targetLangLabel: string;
    overallConfidence: number;
}

export const SideBySideView: React.FC<SideBySideViewProps> = ({
    segments,
    sourceLangLabel,
    targetLangLabel,
    overallConfidence,
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const isScrolling = useRef(false);

    // Synchronized scrolling — since both panes share a single scrollable container
    // we expose a scroll handler that can be attached if they ever split into two panes
    const handleScroll = useCallback(() => {
        if (isScrolling.current) return;
        isScrolling.current = true;
        requestAnimationFrame(() => {
            isScrolling.current = false;
        });
    }, []);

    const lowConfidenceCount = segments.filter((s) => s.confidence < 0.5).length;
    const mediumConfidenceCount = segments.filter(
        (s) => s.confidence >= 0.5 && s.confidence < 0.8
    ).length;

    return (
        <Box>
            {/* Header row */}
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: '36px 1fr 1fr',
                    bgcolor: 'grey.100',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderBottom: 'none',
                    borderRadius: '8px 8px 0 0',
                }}
            >
                <Box sx={{ borderRight: '1px solid', borderColor: 'divider' }} />
                <Box sx={{ p: 1.5, borderRight: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="subtitle2" fontWeight={700}>
                        {sourceLangLabel} — Original
                    </Typography>
                </Box>
                <Box sx={{ p: 1.5 }}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                        <Typography variant="subtitle2" fontWeight={700}>
                            {targetLangLabel} — Translation
                        </Typography>
                        {lowConfidenceCount > 0 && (
                            <Tooltip title={`${lowConfidenceCount} segment(s) need manual review`}>
                                <Chip
                                    icon={<ErrorIcon />}
                                    label={`${lowConfidenceCount} low`}
                                    color="error"
                                    size="small"
                                    variant="outlined"
                                />
                            </Tooltip>
                        )}
                        {mediumConfidenceCount > 0 && (
                            <Tooltip title={`${mediumConfidenceCount} segment(s) recommended for review`}>
                                <Chip
                                    icon={<WarningAmberIcon />}
                                    label={`${mediumConfidenceCount} medium`}
                                    color="warning"
                                    size="small"
                                    variant="outlined"
                                />
                            </Tooltip>
                        )}
                    </Stack>
                </Box>
            </Box>

            {/* Scrollable segments */}
            <Box
                ref={containerRef}
                onScroll={handleScroll}
                sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '0 0 8px 8px',
                    maxHeight: 500,
                    overflowY: 'auto',
                    overflowX: 'hidden',
                }}
            >
                {segments.map((segment) => (
                    <SegmentRow key={segment.lineNumber} segment={segment} />
                ))}
            </Box>

            {/* Legend */}
            <Stack direction="row" spacing={2} sx={{ mt: 1.5 }} flexWrap="wrap">
                <Stack direction="row" spacing={0.5} alignItems="center">
                    <CheckCircleIcon sx={{ fontSize: 14, color: 'success.main' }} />
                    <Typography variant="caption" color="text.secondary">High confidence (≥80%)</Typography>
                </Stack>
                <Stack direction="row" spacing={0.5} alignItems="center">
                    <WarningAmberIcon sx={{ fontSize: 14, color: 'warning.main' }} />
                    <Typography variant="caption" color="text.secondary">Medium confidence (50–80%)</Typography>
                </Stack>
                <Stack direction="row" spacing={0.5} alignItems="center">
                    <ErrorIcon sx={{ fontSize: 14, color: 'error.main' }} />
                    <Typography variant="caption" color="text.secondary">Low confidence (&lt;50%)</Typography>
                </Stack>
                <Stack direction="row" spacing={0.5} alignItems="center">
                    <GavelIcon sx={{ fontSize: 14, color: 'warning.dark' }} />
                    <Typography variant="caption" color="text.secondary">Legal term preserved</Typography>
                </Stack>
            </Stack>
        </Box>
    );
};
