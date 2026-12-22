import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

import type { LegalCase } from '../types';

export const LegalCaseDetailsPage: React.FC = () => {
    const { caseId } = useParams<{ caseId: string }>();
    const location = useLocation();
    const navigate = useNavigate();

    const caseData = location.state as LegalCase | undefined;

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Button
                variant="text"
                onClick={() => { navigate(-1); }}
                sx={{ mb: 2 }}
            >
                &larr; Back to Search Results
            </Button>

            <Paper variant="outlined" sx={{ p: 4 }}>
                {caseData ? (
                    <Stack spacing={3}>
                        <Box>
                            <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
                                {caseData.caseName}
                            </Typography>
                            <Typography variant="subtitle1" color="text.secondary">
                                {caseData.court} • {new Date(caseData.date).toLocaleDateString()}
                            </Typography>
                        </Box>

                        <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1, fontFamily: 'monospace' }}>
                            {caseData.citation}
                        </Box>

                        <Box>
                            <Typography variant="h6" gutterBottom>Summary</Typography>
                            <Typography variant="body1">{caseData.summary}</Typography>
                        </Box>

                        <Box>
                            <Typography variant="h6" gutterBottom>Full Text / Context</Typography>
                            <Typography variant="body1" sx={{ whiteSpace: 'pre-line' }}>{caseData.fullText}</Typography>
                        </Box>
                    </Stack>
                ) : (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography variant="h6" color="text.secondary">
                            Case data not found.
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            ID: {caseId}
                        </Typography>
                    </Box>
                )}
            </Paper>
        </Container>
    );
};

export default LegalCaseDetailsPage;
