import SearchIcon from '@mui/icons-material/Search';
import ArticleIcon from '@mui/icons-material/Article';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
    Box,
    Container,
    Typography,
    TextField,
    InputAdornment,
    Grid,
    Card,
    CardContent,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Tabs,
    Tab,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Divider,
} from '@mui/material';
import React, { useState } from 'react';

// Mock Data
const faqs = [
    { question: "How do I upload a document?", answer: "Go to the Document Management page, drag and drop your file into the designated area, or click to browse your computer. Supported formats include PDF, PNG, and JPEG." },
    { question: "Can I undo a deleted document?", answer: "Currently, deleted documents are kept in a 'pendingDeletion' state for 30 days before being permanently removed. Contact support if you need to recover a document immediately." },
    { question: "How accurate is the Contradiction Analysis?", answer: "Our AI models are highly accurate but should be used as an assistive tool rather than a final judgment. Always review the highlighted contradictions manually." },
    { question: "What languages are supported for translation?", answer: "We currently support translation between English, Hindi, and 10 other regional Indian languages." },
];

const guides = [
    { title: "Getting Started with Nyaya-Sahayak", icon: <ArticleIcon color="primary" />, description: "Learn the basics of navigating your workspace, uploading documents, and setting up your profile." },
    { title: "Understanding Contradiction Reports", icon: <ArticleIcon color="primary" />, description: "A deep dive into how to interpret severity scores, confidence levels, and source references." },
    { title: "Advanced Legal Research", icon: <ArticleIcon color="primary" />, description: "Master boolean operators, exact phrase matching, and filtering by jurisdiction." },
];

const tutorials = [
    { title: "How to Generate a Legal Draft in 5 Minutes", duration: "4:30" },
    { title: "Cross-Examining Witness Statements with AI", duration: "6:15" },
    { title: "Managing Your Document Portfolio", duration: "3:45" },
];

export const HelpCenterPage = (): JSX.Element => {
    const [searchQuery, setSearchQuery] = useState('');
    const [tabValue, setTabValue] = useState(0);

    const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
        setTabValue(newValue);
    };

    const filteredFaqs = faqs.filter(faq =>
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Typography component="h1" variant="h3" fontWeight="bold" gutterBottom textAlign="center">
                Help Center
            </Typography>
            <Typography variant="subtitle1" color="text.secondary" textAlign="center" sx={{ mb: 6 }}>
                Find guides, tutorials, and answers to your questions.
            </Typography>

            <Box sx={{ maxWidth: 600, mx: 'auto', mb: 6 }}>
                <TextField
                    fullWidth
                    variant="outlined"
                    placeholder="Search for help..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon />
                            </InputAdornment>
                        ),
                    }}
                />
            </Box>

            {searchQuery ? (
                <Box>
                    <Typography variant="h5" gutterBottom>
                        Search Results for "{searchQuery}"
                    </Typography>
                    {filteredFaqs.length > 0 ? (
                        filteredFaqs.map((faq, index) => (
                            <Accordion key={index} variant="outlined" sx={{ mb: 1 }}>
                                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                    <Typography fontWeight="medium">{faq.question}</Typography>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <Typography color="text.secondary">{faq.answer}</Typography>
                                </AccordionDetails>
                            </Accordion>
                        ))
                    ) : (
                        <Typography color="text.secondary">No results found. Try adjusting your search terms.</Typography>
                    )}
                </Box>
            ) : (
                <>
                    <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                        <Tabs value={tabValue} onChange={handleTabChange} aria-label="help center tabs" centered>
                            <Tab label="Guides" />
                            <Tab label="Tutorials" />
                            <Tab label="FAQ" />
                        </Tabs>
                    </Box>

                    {/* Guides Tab */}
                    {tabValue === 0 && (
                        <Grid container spacing={3}>
                            {guides.map((guide, index) => (
                                <Grid item xs={12} md={4} key={index}>
                                    <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column', transition: '0.2s', '&:hover': { boxShadow: 2, borderColor: 'primary.main', cursor: 'pointer' } }}>
                                        <CardContent>
                                            <Box sx={{ mb: 2 }}>
                                                {guide.icon}
                                            </Box>
                                            <Typography variant="h6" gutterBottom>
                                                {guide.title}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {guide.description}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    )}

                    {/* Tutorials Tab */}
                    {tabValue === 1 && (
                        <Card variant="outlined">
                            <List disablePadding>
                                {tutorials.map((tutorial, index) => (
                                    <React.Fragment key={index}>
                                        <ListItem sx={{ py: 2, '&:hover': { bgcolor: 'action.hover', cursor: 'pointer' } }}>
                                            <ListItemIcon>
                                                <PlayCircleOutlineIcon color="primary" fontSize="large" />
                                            </ListItemIcon>
                                            <ListItemText
                                                primary={<Typography variant="subtitle1" fontWeight="medium">{tutorial.title}</Typography>}
                                                secondary={`Video Tutorial • ${tutorial.duration}`}
                                            />
                                        </ListItem>
                                        {index < tutorials.length - 1 && <Divider />}
                                    </React.Fragment>
                                ))}
                            </List>
                        </Card>
                    )}

                    {/* FAQ Tab */}
                    {tabValue === 2 && (
                        <Box>
                            {faqs.map((faq, index) => (
                                <Accordion key={index} variant="outlined" sx={{ mb: 1 }}>
                                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <HelpOutlineIcon color="action" fontSize="small" />
                                            <Typography fontWeight="medium">{faq.question}</Typography>
                                        </Box>
                                    </AccordionSummary>
                                    <AccordionDetails>
                                        <Typography color="text.secondary" sx={{ pl: 3.5 }}>{faq.answer}</Typography>
                                    </AccordionDetails>
                                </Accordion>
                            ))}
                        </Box>
                    )}
                </>
            )}
        </Container>
    );
};

export default HelpCenterPage;
