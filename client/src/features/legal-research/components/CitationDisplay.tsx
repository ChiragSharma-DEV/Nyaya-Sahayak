import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import type { LegalCase } from '../types';

interface CitationDisplayProps {
    result: LegalCase;
}

export const CitationDisplay: React.FC<CitationDisplayProps> = ({ result }) => {
    const navigate = useNavigate();
    const [copied, setCopied] = useState(false);
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

    const handleCopy = (e: React.MouseEvent) => {
        e.stopPropagation(); // prevent card click or popover toggle if nested
        navigator.clipboard.writeText(result.citation).then(() => {
            setCopied(true);
            setTimeout(() => { setCopied(false); }, 2000);
        }).catch(() => {
            // Handle clipboard failure silently without console noise
        });
    };

    const handlePopoverOpen = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handlePopoverClose = () => {
        setAnchorEl(null);
    };

    const popoverOpen = Boolean(anchorEl);

    const isHighlyRelevant = result.relevanceScore >= 70;

    const navigateToDetails = () => {
        navigate(`/legal-research/case/${result.id}`, { state: result });
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            navigateToDetails();
        }
    };

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1, flexWrap: 'wrap' }}>
            {/* Clickable Citation Box */}
            <Tooltip title="Click for Case Details">
                <Box
                    role="button"
                    tabIndex={0}
                    onClick={navigateToDetails}
                    onKeyDown={handleKeyDown}
                    onMouseEnter={handlePopoverOpen}
                    onMouseLeave={handlePopoverClose}
                    sx={{
                        px: 1.5,
                        py: 0.5,
                        bgcolor: 'grey.50',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 1,
                        fontFamily: 'monospace',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        display: 'inline-flex',
                        alignItems: 'center',
                        '&:hover': {
                            bgcolor: 'grey.100',
                            borderColor: 'primary.main',
                            boxShadow: 1,
                        }
                    }}
                    aria-label={`View details for ${result.citation}`}
                >
                    {result.citation}
                </Box>
            </Tooltip>

            {/* Copy Button */}
            <Tooltip title={copied ? 'Copied!' : 'Copy Citation'}>
                <IconButton
                    size="small"
                    onClick={handleCopy}
                    aria-label="Copy citation"
                    color={copied ? 'success' : 'default'}
                    sx={{ border: '1px solid', borderColor: 'divider', bgcolor: 'transparent' }}
                >
                    <ContentCopyIcon fontSize="small" />
                </IconButton>
            </Tooltip>

            {/* Verification Badge */}
            <Tooltip title={isHighlyRelevant ? "High Relevance Precedent" : "Limited Relevance"}>
                <Box sx={{ display: 'inline-flex', alignItems: 'center', ml: 1 }}>
                    {isHighlyRelevant ? (
                        <CheckCircleIcon color="success" fontSize="small" />
                    ) : (
                        <InfoOutlinedIcon color="disabled" fontSize="small" />
                    )}
                </Box>
            </Tooltip>

            {/* Metadata Popover (Hover) */}
            <Popover
                id={`metadata-popover-${result.id}`}
                sx={{
                    pointerEvents: 'none',
                }}
                open={popoverOpen}
                anchorEl={anchorEl}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'left',
                }}
                onClose={handlePopoverClose}
                disableRestoreFocus
            >
                <Box sx={{ p: 2, maxWidth: 300 }}>
                    <Stack spacing={1}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            {result.court}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Date: {new Date(result.date).toLocaleDateString()}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Type: {result.caseType}
                        </Typography>
                        {result.sections.length > 0 && (
                            <Typography variant="body2" color="text.secondary">
                                Sections: {result.sections.join(', ')}
                            </Typography>
                        )}
                    </Stack>
                </Box>
            </Popover>
        </Box>
    );
};
