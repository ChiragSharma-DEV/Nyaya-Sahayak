import React, { useState } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    TextField,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Stack,
    IconButton,
    SelectChangeEvent,
} from '@mui/material';
import ClearIcon from '@mui/icons-material/Clear';
import { ContextualHelp } from '@shared/components/accessibility';

// Mock list of existing user documents for the selector
const MOCK_DOCUMENTS = [
    { id: 'doc1', name: 'Witness Statement (doc1.pdf)' },
    { id: 'doc2', name: 'Police Report (doc2.pdf)' },
    { id: 'doc3', name: 'Financial Ledger (doc3.csv)' },
];

export interface TranslationInputProps {
    onTranslate: (text: string, documentId?: string) => void;
    isTranslating: boolean;
    maxLength?: number;
}

export const TranslationInput: React.FC<TranslationInputProps> = ({
    onTranslate,
    isTranslating,
    maxLength = 5000,
}) => {
    const [inputType, setInputType] = useState<'text' | 'document'>('text');
    const [text, setText] = useState('');
    const [selectedDocumentId, setSelectedDocumentId] = useState('');

    const handleTextChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setText(event.target.value);
    };

    const handleDocumentChange = (event: SelectChangeEvent) => {
        setSelectedDocumentId(event.target.value);
        setText(`[Selected Document ID for backend to fetch: ${event.target.value}]`);
    };

    const handleClear = () => {
        setText('');
        setSelectedDocumentId('');
    };

    const handleSubmit = () => {
        if (inputType === 'text' && text.trim()) {
            onTranslate(text);
        } else if (inputType === 'document' && selectedDocumentId) {
            onTranslate(text, selectedDocumentId);
        }
    };

    const isSubmitDisabled = isTranslating || (inputType === 'text' && !text.trim()) || (inputType === 'document' && !selectedDocumentId);

    return (
        <Card variant="outlined">
            <CardContent>
                <Stack spacing={2}>
                    <Stack direction="row" spacing={2} alignItems="center">
                        <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
                            <Typography variant="h6">
                                Input Source
                            </Typography>
                            <ContextualHelp
                                title="Translation Input"
                                description="Choose between typing/pasting raw text manually, or selecting one of your pre-existing documents to translate its entire content."
                                iconSize="small"
                            />
                        </Box>
                        <Button
                            variant={inputType === 'text' ? 'contained' : 'outlined'}
                            size="small"
                            onClick={() => setInputType('text')}
                        >
                            Paste Text
                        </Button>
                        <Button
                            variant={inputType === 'document' ? 'contained' : 'outlined'}
                            size="small"
                            onClick={() => setInputType('document')}
                        >
                            Select Document
                        </Button>
                    </Stack>

                    {inputType === 'document' && (
                        <FormControl fullWidth>
                            <InputLabel id="document-selector-label">Select Document to Translate</InputLabel>
                            <Select
                                labelId="document-selector-label"
                                id="document-selector"
                                value={selectedDocumentId}
                                label="Select Document to Translate"
                                onChange={handleDocumentChange}
                            >
                                {MOCK_DOCUMENTS.map((doc) => (
                                    <MenuItem key={doc.id} value={doc.id}>
                                        {doc.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    )}

                    <Box sx={{ position: 'relative' }}>
                        <TextField
                            label={inputType === 'text' ? "Enter text to translate..." : "Document Preview / Reference"}
                            multiline
                            rows={8}
                            fullWidth
                            value={text}
                            onChange={handleTextChange}
                            disabled={inputType === 'document'}
                            placeholder="Start typing or pasting text here..."
                            InputProps={{
                                endAdornment: text && inputType === 'text' && (
                                    <IconButton
                                        aria-label="clear text"
                                        onClick={handleClear}
                                        edge="end"
                                        sx={{ position: 'absolute', top: 8, right: 8 }}
                                    >
                                        <ClearIcon />
                                    </IconButton>
                                )
                            }}
                        />
                        {inputType === 'text' && (
                            <Typography
                                variant="caption"
                                color={text.length > maxLength ? 'error' : 'text.secondary'}
                                sx={{ position: 'absolute', bottom: -20, right: 0 }}
                            >
                                {text.length} / {maxLength}
                            </Typography>
                        )}
                    </Box>
                    <Box sx={{ pt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            variant="contained"
                            color="primary"
                            size="large"
                            onClick={handleSubmit}
                            disabled={isSubmitDisabled}
                        >
                            {isTranslating ? 'Translating...' : 'Translate'}
                        </Button>
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    );
};
