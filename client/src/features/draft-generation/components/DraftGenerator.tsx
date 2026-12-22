import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import LinearProgress from '@mui/material/LinearProgress';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

import { DocumentTemplate } from '../types/template.types';
import { CaseFactsFormValues } from '../schemas/caseFacts.schema';
import { Precedent } from '../types/precedent.types';

interface DraftGeneratorProps {
    template: DocumentTemplate;
    caseFacts: CaseFactsFormValues;
    precedents: Precedent[];
    onCancel: () => void;
    onComplete: () => void;
}

export const DraftGenerator: React.FC<DraftGeneratorProps> = ({
    template,
    caseFacts,
    precedents,
    onCancel,
    onComplete
}) => {
    const [progress, setProgress] = useState(0);
    const [statusText, setStatusText] = useState('Initializing AI model...');
    const [estimatedTimeRemaining, setEstimatedTimeRemaining] = useState(15);
    const [isCompleted, setIsCompleted] = useState(false);

    useEffect(() => {
        if (isCompleted) return;

        const totalTimeSeconds = 15;
        const intervalMs = 500;
        const incrementAmount = 100 / (totalTimeSeconds * (1000 / intervalMs));

        const interval = setInterval(() => {
            setProgress((prev) => {
                const nextProgress = prev + incrementAmount;

                if (nextProgress >= 100) {
                    clearInterval(interval);
                    setIsCompleted(true);
                    setStatusText('Draft generation complete!');
                    return 100;
                }

                // Update status text based on progress
                if (nextProgress < 25) {
                    setStatusText('Analyzing case facts and identifying key entities...');
                } else if (nextProgress < 50) {
                    setStatusText(`Integrating ${precedents.length} precedent(s) into legal context...`);
                } else if (nextProgress < 75) {
                    setStatusText(`Structuring ${template.name} template...`);
                } else {
                    setStatusText('Finalizing draft and applying formatting...');
                }

                return nextProgress;
            });

            setEstimatedTimeRemaining((prev) => Math.max(0, prev - (intervalMs / 1000)));
        }, intervalMs);

        return () => clearInterval(interval);
    }, [isCompleted, template.name, precedents.length]);

    return (
        <Card variant="outlined" sx={{ mb: 4 }}>
            <CardContent sx={{ p: 4 }}>
                {!isCompleted ? (
                    <Stack spacing={4} alignItems="center">
                        <CircularProgress size={60} thickness={4} />

                        <Box sx={{ width: '100%', textAlign: 'center' }}>
                            <Typography variant="h6" gutterBottom>
                                Generating Document Draft
                            </Typography>
                            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                                {statusText}
                            </Typography>

                            <LinearProgress
                                variant="determinate"
                                value={progress}
                                sx={{ height: 10, borderRadius: 5, mb: 1 }}
                            />

                            <Stack direction="row" justifyContent="space-between">
                                <Typography variant="body2" color="text.secondary">
                                    {Math.round(progress)}% Complete
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Estimated time remaining: {Math.ceil(estimatedTimeRemaining)}s
                                </Typography>
                            </Stack>
                        </Box>

                        <Button
                            variant="outlined"
                            color="error"
                            onClick={onCancel}
                            sx={{ mt: 2 }}
                        >
                            Cancel Generation
                        </Button>
                    </Stack>
                ) : (
                    <Stack spacing={3} alignItems="center">
                        <CheckCircleIcon color="success" sx={{ fontSize: 80 }} />
                        <Box textAlign="center">
                            <Typography variant="h5" gutterBottom>
                                Draft Successfully Generated!
                            </Typography>
                            <Typography variant="body1" color="text.secondary">
                                Your {template.name} document for {caseFacts.petitionerName} vs. {caseFacts.respondentName} is ready.
                            </Typography>
                        </Box>
                        <Alert severity="success" sx={{ width: '100%', mt: 2, mb: 2 }}>
                            The AI has incorporated {precedents.length} precedent(s) and structured the facts appropriately.
                        </Alert>
                        <Button
                            variant="contained"
                            color="primary"
                            size="large"
                            onClick={onComplete}
                        >
                            Proceed to Draft Editor
                        </Button>
                    </Stack>
                )}
            </CardContent>
        </Card>
    );
};

export default DraftGenerator;
