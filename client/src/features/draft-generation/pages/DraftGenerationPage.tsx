import { useState } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import DocumentTypeSelector from '../components/DocumentTypeSelector';
import CaseFactsForm from '../components/CaseFactsForm';
import PrecedentSelector from '../components/PrecedentSelector';
import DraftGenerator from '../components/DraftGenerator';
import DraftEditor from '../components/DraftEditor';
import { DocumentTemplate } from '../types/template.types';
import { CaseFactsFormValues } from '../schemas/caseFacts.schema';
import { Precedent } from '../types/precedent.types';

type DraftingStep = 'template' | 'facts' | 'precedents' | 'generate' | 'review';

const DraftGenerationPage = (): JSX.Element => {
  const [currentStep, setCurrentStep] = useState<DraftingStep>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<DocumentTemplate | null>(null);
  const [caseFacts, setCaseFacts] = useState<CaseFactsFormValues | null>(null);
  const [selectedPrecedents, setSelectedPrecedents] = useState<Precedent[]>([]);

  const handleSelectTemplate = (template: DocumentTemplate) => {
    setSelectedTemplate(template);
    setCurrentStep('facts');
  };

  const handleCancelDrafting = () => {
    setSelectedTemplate(null);
    setCaseFacts(null);
    setSelectedPrecedents([]);
    setCurrentStep('template');
  };

  const handleSaveDraft = (data: CaseFactsFormValues) => {
    setCaseFacts(data);
    console.log('Draft saved for', selectedTemplate?.name, data);
  };

  const handleSubmitFacts = (data: CaseFactsFormValues) => {
    setCaseFacts(data);
    setCurrentStep('precedents');
  };

  const handleBackToFacts = () => {
    setCurrentStep('facts');
  };

  const handleProceedToGenerate = (precedents: Precedent[]) => {
    setSelectedPrecedents(precedents);
    setCurrentStep('generate');
  };

  const handleCancelGeneration = () => {
    setCurrentStep('precedents');
  };

  const handleCompleteGeneration = () => {
    setCurrentStep('review');
  };

  return (
    <Stack spacing={2} sx={{ mb: 4 }}>
      <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
        Draft Generation
      </Typography>
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography color="text.secondary" variant="body2">
            Generate legal drafts with reusable templates, contextual data retrieval, and controlled
            review flows.
          </Typography>
        </CardContent>
      </Card>

      {currentStep === 'template' && (
        <DocumentTypeSelector onSelectTemplate={handleSelectTemplate} />
      )}

      {currentStep === 'facts' && selectedTemplate && (
        <Stack spacing={3}>
          <Typography variant="h5">Drafting: {selectedTemplate.name} - Case Facts</Typography>
          <CaseFactsForm
            onCancel={handleCancelDrafting}
            onSave={handleSaveDraft}
            onSubmit={handleSubmitFacts}
            defaultValues={caseFacts || undefined}
          />
        </Stack>
      )}

      {currentStep === 'precedents' && selectedTemplate && (
        <Stack spacing={3}>
          <Typography variant="h5">Drafting: {selectedTemplate.name} - Precedents</Typography>
          <PrecedentSelector
            onBack={handleBackToFacts}
            onProceed={handleProceedToGenerate}
          />
        </Stack>
      )}

      {currentStep === 'generate' && selectedTemplate && caseFacts && (
        <DraftGenerator
          template={selectedTemplate}
          caseFacts={caseFacts}
          precedents={selectedPrecedents}
          onCancel={handleCancelGeneration}
          onComplete={handleCompleteGeneration}
        />
      )}

      {currentStep === 'review' && selectedTemplate && caseFacts && (
        <DraftEditor
          template={selectedTemplate}
          caseFacts={caseFacts}
          precedents={selectedPrecedents}
        />
      )}
    </Stack>
  );
};

export default DraftGenerationPage;