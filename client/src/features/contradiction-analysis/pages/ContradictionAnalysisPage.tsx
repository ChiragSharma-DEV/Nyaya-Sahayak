import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';

import type { DocumentData } from '@app/routes/AppRouter';

import { AnalysisRequestForm } from '../components/AnalysisRequestForm';
import { DocumentSelector } from '../components/DocumentSelector';

interface ContradictionAnalysisPageProps {
  documents: DocumentData[];
  refreshDocuments?: () => Promise<void>;
}

const ContradictionAnalysisPage = ({ documents, refreshDocuments }: ContradictionAnalysisPageProps): JSX.Element => {
  const [selectedDocs, setSelectedDocs] = useState<DocumentData[]>([]);

  useEffect(() => {
    void refreshDocuments?.();
  }, [refreshDocuments]);

  return (
    <Stack spacing={4}>
      <Stack spacing={1}>
        <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
          Contradiction Analysis
        </Typography>
        <Typography color="text.secondary">
          Compare statements, detect legal inconsistencies, and track contradiction confidence
          with explainable traceability.
        </Typography>
      </Stack>

      <DocumentSelector
        documents={documents}
        selectedDocs={selectedDocs}
        onSelectionChange={setSelectedDocs}
      />

      <AnalysisRequestForm selectedDocs={selectedDocs} />

    </Stack>
  );
};

export default ContradictionAnalysisPage;