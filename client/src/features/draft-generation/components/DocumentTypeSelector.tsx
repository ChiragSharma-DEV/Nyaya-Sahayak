import ArticleIcon from '@mui/icons-material/Article';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import GavelIcon from '@mui/icons-material/Gavel';
import HistoryEduIcon from '@mui/icons-material/HistoryEdu';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import React, { useState } from 'react';

import { AVAILABLE_TEMPLATES } from '../types/template.types';

import type { DocumentTemplate } from '../types/template.types';

const iconMap: Record<string, React.ReactNode> = {
    Gavel: <GavelIcon fontSize="large" color="primary" />,
    Article: <ArticleIcon fontSize="large" color="primary" />,
    Assignment: <AssignmentIcon fontSize="large" color="primary" />,
    HistoryEdu: <HistoryEduIcon fontSize="large" color="primary" />
};

interface DocumentTypeSelectorProps {
    onSelectTemplate: (template: DocumentTemplate) => void;
}

const DocumentTypeSelector: React.FC<DocumentTypeSelectorProps> = ({ onSelectTemplate }) => {
    const [selectedTemplate, setSelectedTemplate] = useState<DocumentTemplate | null>(null);
    const [detailsOpen, setDetailsOpen] = useState(false);

    const handleTemplateClick = (template: DocumentTemplate) => {
        setSelectedTemplate(template);
        setDetailsOpen(true);
    };

    const handleCloseDetails = () => {
        setDetailsOpen(false);
    };

    const handleConfirmSelection = () => {
        if (selectedTemplate) {
            onSelectTemplate(selectedTemplate);
            setDetailsOpen(false);
        }
    };

    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Select Document Template
            </Typography>
            <Grid container spacing={3}>
                {AVAILABLE_TEMPLATES.map((template) => (
                    <Grid item xs={12} sm={6} md={3} key={template.id}>
                        <Card variant="outlined" sx={{ height: '100%' }}>
                            <CardActionArea
                                onClick={() => { handleTemplateClick(template); }}
                                sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}
                            >
                                <CardContent>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                        {template.icon && iconMap[template.icon]}
                                        <Typography variant="h6" component="div" sx={{ ml: template.icon ? 1 : 0 }}>
                                            {template.name}
                                        </Typography>
                                    </Box>
                                    <Typography variant="body2" color="text.secondary">
                                        {template.description}
                                    </Typography>
                                </CardContent>
                            </CardActionArea>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            <Dialog open={detailsOpen} onClose={handleCloseDetails} maxWidth="md" fullWidth>
                {selectedTemplate && (
                    <>
                        <DialogTitle>{selectedTemplate.name} Details</DialogTitle>
                        <DialogContent dividers>
                            <Grid container spacing={3}>
                                <Grid item xs={12} md={6}>
                                    <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                                        Description
                                    </Typography>
                                    <Typography variant="body2" paragraph>
                                        {selectedTemplate.description}
                                    </Typography>

                                    <Typography variant="subtitle1" fontWeight="bold" gutterBottom sx={{ mt: 2 }}>
                                        Required Information
                                    </Typography>
                                    <List dense>
                                        {selectedTemplate.requiredFields.map((field) => (
                                            <ListItem key={field.id} alignItems="flex-start" sx={{ px: 0 }}>
                                                <ListItemIcon sx={{ minWidth: 32 }}>
                                                    <CheckCircleOutlineIcon color="success" fontSize="small" />
                                                </ListItemIcon>
                                                <ListItemText
                                                    primary={field.label}
                                                    secondary={field.required ? 'Required' : 'Optional'}
                                                />
                                            </ListItem>
                                        ))}
                                    </List>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                                        Preview
                                    </Typography>
                                    <Box
                                        sx={{
                                            p: 2,
                                            bgcolor: 'grey.50',
                                            borderRadius: 1,
                                            border: '1px solid',
                                            borderColor: 'grey.200',
                                            height: '100%',
                                            minHeight: 200,
                                            whiteSpace: 'pre-line',
                                            fontFamily: 'monospace',
                                            fontSize: '0.875rem'
                                        }}
                                    >
                                        {selectedTemplate.previewText || 'Preview not available.'}
                                    </Box>
                                </Grid>
                            </Grid>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={handleCloseDetails}>Cancel</Button>
                            <Button onClick={handleConfirmSelection} variant="contained" color="primary">
                                Use Template
                            </Button>
                        </DialogActions>
                    </>
                )}
            </Dialog>
        </Box>
    );
};

export default DocumentTypeSelector;
