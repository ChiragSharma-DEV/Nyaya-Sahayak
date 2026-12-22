import {
    Box,
    Card,
    CardContent,
    Typography,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    Button,
    Stack,
    Alert,
    CircularProgress,
    Divider,
} from '@mui/material';
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import { ROUTE_PATHS } from '../../../app/routes/routePaths';

import type { DocumentData } from '../../../app/routes/AppRouter';
import type { ContradictionReport } from '../types/analysis.types';
import { analysisService } from '../services/analysisService';

interface AnalysisRequestFormProps {
    selectedDocs: DocumentData[];
}

export const AnalysisRequestForm: React.FC<AnalysisRequestFormProps> = ({ selectedDocs }) => {
    const navigate = useNavigate();
    const [analysisType, setAnalysisType] = useState<string>('');
    const [notes, setNotes] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    const docCount = selectedDocs.length;
    const isValidCount = docCount >= 2;
    const isValidType = analysisType.trim() !== '';
    const canSubmit = isValidCount && isValidType;

    // Calculate dynamic mock values
    let estimatedTime = 0;
    if (docCount === 2) estimatedTime = 15;
    else if (docCount >= 3 && docCount <= 4) estimatedTime = 30;
    else if (docCount >= 5) estimatedTime = 60;

    const estimatedCost = docCount * 10;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setHasTriedSubmit(true);

        if (!canSubmit) return;

        setIsSubmitting(true);

        try {
            const documentIds = selectedDocs.map(d => d.documentId);
            
            // Call the backend API to start contradiction analysis
            const result = await analysisService.startContradictionAnalysis(
                documentIds,
                analysisType,
                notes
            );

            // Navigate to the report page with the analysis ID
            navigate(ROUTE_PATHS.contradictionAnalysisReport, {
                state: { 
                    analysisId: result.analysisId,
                    documentIds,
                    analysisType,
                    notes
                }
            });
} catch (error) {
            console.error('Failed to start analysis:', error);
            // Show error to user - API call failed
            setHasTriedSubmit(false);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card sx={{ mt: 4 }}>
            <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
                <Typography variant="h6" gutterBottom>
                    Configure Analysis
                </Typography>

                <form onSubmit={handleSubmit}>
                    <Stack spacing={4} sx={{ mt: 3 }}>

                        <FormControl fullWidth required error={hasTriedSubmit && !isValidType}>
                            <InputLabel>Analysis Type</InputLabel>
                            <Select
                                value={analysisType}
                                label="Analysis Type"
                                onChange={(e) => { setAnalysisType(e.target.value); }}
                                disabled={!isValidCount || isSubmitting}
                            >
                                <MenuItem value="witness_vs_police">Witness vs Police Statement</MenuItem>
                                <MenuItem value="multi_witness">Multi-Witness Cross Comparison</MenuItem>
                                <MenuItem value="timeline_inconsistency">Timeline Inconsistency Detection</MenuItem>
                                <MenuItem value="custom_cross_review">Custom Cross-Document Review</MenuItem>
                            </Select>
                        </FormControl>

                        <TextField
                            label="Optional Notes"
                            multiline
                            rows={4}
                            placeholder="Add additional context or analysis instructions..."
                            value={notes}
                            onChange={(e) => { setNotes(e.target.value); }}
                            disabled={!isValidCount || isSubmitting}
                            fullWidth
                        />

                        {!isValidCount ? (
                            <Alert severity="warning">
                                Please select at least 2 indexed documents from the table above to configure an analysis.
                            </Alert>
                        ) : (
                            <Box sx={{ bgcolor: 'background.default', p: 2, borderRadius: 1, border: 1, borderColor: 'divider' }}>
                                <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                                    <Box>
                                        <Typography variant="subtitle2" color="text.secondary">
                                            Estimated Processing Time
                                        </Typography>
                                        <Typography variant="body1" fontWeight={500}>
                                            ~{estimatedTime} seconds
                                        </Typography>
                                    </Box>
                                    <Divider orientation="vertical" flexItem />
                                    <Box textAlign="right">
                                        <Typography variant="subtitle2" color="text.secondary">
                                            Estimated Token Cost
                                        </Typography>
                                        <Typography variant="body1" fontWeight={500} color="primary">
                                            ₹{estimatedCost}
                                        </Typography>
                                    </Box>
                                </Stack>
                            </Box>
                        )}

                        {hasTriedSubmit && isValidCount && !isValidType && (
                            <Alert severity="error">
                                Please select an Analysis Type before proceeding.
                            </Alert>
                        )}

                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                            <Button
                                type="submit"
                                variant="contained"
                                size="large"
                                disabled={!isValidCount || isSubmitting}
                                startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : undefined}
                                sx={{
                                    minWidth: 200,
                                    transition: 'all 0.2s ease-in-out',
                                    ...(isSubmitting && {
                                        bgcolor: 'primary.light',
                                    })
                                }}
                            >
                                {isSubmitting ? 'Processing Content...' : 'Start Analysis'}
                            </Button>
                        </Box>

                    </Stack>
                </form>
            </CardContent>
        </Card>
    );
};
