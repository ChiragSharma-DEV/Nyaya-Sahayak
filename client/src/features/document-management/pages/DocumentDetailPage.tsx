import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { Box, Typography, Breadcrumbs, Link as MuiLink } from '@mui/material';
import { useParams, Link, useNavigate } from 'react-router-dom';

import type { DocumentData } from '@app/routes/AppRouter';

import { DocumentDetail } from '../components/DocumentDetail';

interface DocumentDetailPageProps {
    documents: DocumentData[];
    setDocuments: React.Dispatch<React.SetStateAction<DocumentData[]>>;
}

const DocumentDetailPage = ({ documents, setDocuments }: DocumentDetailPageProps): JSX.Element => {
    const { documentId } = useParams<{ documentId: string }>();
    const navigate = useNavigate();

    return (
        <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, margin: '0 auto' }}>

            {/* Breadcrumbs Navigation */}
            <Breadcrumbs
                separator={<NavigateNextIcon fontSize="small" />}
                aria-label="breadcrumb"
                sx={{ mb: 3 }}
            >
                <MuiLink component={Link} to="/documents" color="inherit" underline="hover">
                    Documents
                </MuiLink>
                <Typography color="text.primary">Document Details</Typography>
            </Breadcrumbs>

            {/* Back Button Layout */}
            <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 1 }}>
                <MuiLink
                    component="button"
                    variant="body2"
                    onClick={() => { navigate('/documents'); }}
                    sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                >
                    <ArrowBackIcon fontSize="small" sx={{ mr: 0.5 }} /> Back to List
                </MuiLink>
            </Box>

            {/* Core Component */}
            {documentId ? (
                <DocumentDetail documentId={documentId} documents={documents} setDocuments={setDocuments} />
            ) : (
                <Typography color="error">Invalid Document ID</Typography>
            )}

        </Box>
    );
};

export default DocumentDetailPage;
