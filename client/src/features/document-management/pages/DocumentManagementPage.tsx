import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React from 'react';

import type { DocumentData } from '@app/routes/AppRouter';

import { DocumentUpload } from '@shared/components/ui/DocumentUpload';
import { AppCard } from '../../../components/ui';

import { DocumentList } from '../components/DocumentList';

interface DocumentManagementPageProps {
  documents: DocumentData[];
  setDocuments: React.Dispatch<React.SetStateAction<DocumentData[]>>;
  refreshDocuments: () => Promise<void>;
}

const DocumentManagementPage = ({ documents, setDocuments, refreshDocuments }: DocumentManagementPageProps): JSX.Element => {
  React.useEffect(() => {
    void refreshDocuments();
  }, [refreshDocuments]);

  return (
    <Stack spacing={4}>
      <Stack spacing={1}>
        <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
          Document Management
        </Typography>
        <Typography color="text.secondary">
          Upload, index, version, and securely organize legal documents.
        </Typography>
      </Stack>

      <AppCard title="Upload New Documents">
        <DocumentUpload onFilesChange={(files) => { console.log('Files staged for upload:', files); }} onUploadComplete={() => { void refreshDocuments(); }} />
      </AppCard>

      <DocumentList documents={documents} setDocuments={setDocuments} />

      <AppCard title="Foundation Ready">
        <Typography color="text.secondary" variant="body2">
          This module scaffold is wired for typed API integration, React Query caching, and MSW-driven contract-first development.
        </Typography>
      </AppCard>
    </Stack>
  );
};

export default DocumentManagementPage;