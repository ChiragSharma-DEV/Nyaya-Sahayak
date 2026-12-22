import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';

import { ContextualHelp } from '../../../shared/components/accessibility';
import { caseFactsSchema } from '../schemas/caseFacts.schema';

import type { CaseFactsFormValues } from '../schemas/caseFacts.schema';

interface CaseFactsFormProps {
    onSave?: (data: CaseFactsFormValues) => void;
    onSubmit?: (data: CaseFactsFormValues) => void;
    onCancel?: () => void;
    defaultValues?: CaseFactsFormValues;
}

export const CaseFactsForm: React.FC<CaseFactsFormProps> = ({ onSave, onSubmit, onCancel, defaultValues }) => {
    const [saveSuccess, setSaveSuccess] = useState(false);

    const {
        register,
        handleSubmit,
        getValues,
        formState: { errors, isSubmitting }
    } = useForm<CaseFactsFormValues>({
        resolver: zodResolver(caseFactsSchema),
        mode: 'onTouched',
        defaultValues: defaultValues || {
            petitionerName: '',
            respondentName: '',
            caseNumber: '',
            courtName: '',
            factsDescription: '',
            reliefSought: ''
        }
    });

    const handleFormSubmit = (data: CaseFactsFormValues) => {
        if (onSubmit) {
            onSubmit(data);
        }
    };

    const handleSaveDraft = () => {
        const data = getValues();
        if (onSave) {
            onSave(data);
        }
        setSaveSuccess(true);
    };

    return (
        <Box component="form" onSubmit={(e) => { void handleSubmit(handleFormSubmit)(e); }} noValidate>
            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardHeader title="Party Information" titleTypographyProps={{ variant: 'h6' }} />
                <Divider />
                <CardContent>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <Typography variant="caption" color="text.secondary">Petitioner Name *</Typography>
                                <ContextualHelp
                                    title="Petitioner"
                                    description="The person or entity filing the petition or initiating the lawsuit."
                                />
                            </Box>
                            <TextField
                                {...register('petitionerName')}
                                fullWidth
                                required
                                error={!!errors.petitionerName}
                                helperText={errors.petitionerName?.message}
                                placeholder="Enter Petitioner's name"
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                {...register('respondentName')}
                                label="Respondent Name"
                                fullWidth
                                required
                                error={!!errors.respondentName}
                                helperText={errors.respondentName?.message}
                                placeholder="Enter Respondent's name"
                            />
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardHeader title="Case Details" titleTypographyProps={{ variant: 'h6' }} />
                <Divider />
                <CardContent>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                            <TextField
                                {...register('caseNumber')}
                                label="Case Number"
                                fullWidth
                                required
                                error={!!errors.caseNumber}
                                helperText={errors.caseNumber?.message}
                                placeholder="e.g., WP(C) 1234/2023"
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                {...register('courtName')}
                                label="Court Name"
                                fullWidth
                                required
                                error={!!errors.courtName}
                                helperText={errors.courtName?.message}
                                placeholder="e.g., Delhi High Court"
                            />
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardHeader title="Facts & Relief" titleTypographyProps={{ variant: 'h6' }} />
                <Divider />
                <CardContent>
                    <Grid container spacing={3}>
                        <Grid item xs={12}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <Typography variant="subtitle2">
                                    Facts Description
                                </Typography>
                                <ContextualHelp
                                    title="Case Facts"
                                    description="Provide a concise, chronological breakdown of the key facts leading up to this case. Be as detailed as necessary to support your prayer for relief."
                                />
                            </Box>
                            <TextField
                                {...register('factsDescription')}
                                fullWidth
                                multiline
                                rows={6}
                                required
                                error={!!errors.factsDescription}
                                helperText={errors.factsDescription?.message}
                                placeholder="Start typing the case facts here..."
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <Typography variant="subtitle2">
                                    Relief Sought
                                </Typography>
                                <ContextualHelp
                                    title="Prayer / Relief"
                                    description="Explicitly state what you are asking the court to grant in conclusion to the drafted document."
                                />
                            </Box>
                            <TextField
                                {...register('reliefSought')}
                                fullWidth
                                multiline
                                rows={3}
                                required
                                error={!!errors.reliefSought}
                                helperText={errors.reliefSought?.message}
                                placeholder="e.g., Grant interim bail to the applicant..."
                            />
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
            <Stack direction="row" spacing={2} justifyContent="flex-end">
                {onCancel && (
                    <Button variant="outlined" color="inherit" onClick={onCancel}>
                        Cancel
                    </Button>
                )}
                <Button variant="outlined" color="primary" onClick={handleSaveDraft}>
                    Save Draft
                </Button>
                <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? 'Processing...' : 'Proceed to Precedents'}
                </Button>
            </Stack>

            <Snackbar
                open={saveSuccess}
                autoHideDuration={4000}
                onClose={() => { setSaveSuccess(false); }}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity="success" sx={{ width: '100%' }}>
                    Draft saved successfully!
                </Alert>
            </Snackbar>
        </Box >
    );
};

export default CaseFactsForm;
