import React, { useState } from 'react';
import {
    Box,
    Button,
    ButtonGroup,
    Chip,
    LinearProgress,
    Menu,
    MenuItem,
    Snackbar,
    Alert,
    Stack,
    Tooltip,
    Typography,
    Divider,
    CircularProgress,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import CheckIcon from '@mui/icons-material/Check';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ArticleIcon from '@mui/icons-material/Article';
import TextSnippetIcon from '@mui/icons-material/TextSnippet';
import ViewColumnIcon from '@mui/icons-material/ViewColumn';

import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle } from 'docx';
import jsPDF from 'jspdf';
import { TextSegment } from '../SideBySideView';

export type ExportFormat = 'txt' | 'docx' | 'pdf' | 'pdf-bilingual';

export interface TranslationExportBarProps {
    originalText: string;
    translatedText: string;
    segments?: TextSegment[];
    sourceLangLabel: string;
    targetLangLabel: string;
}

function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

export const TranslationExportBar: React.FC<TranslationExportBarProps> = ({
    originalText,
    translatedText,
    segments,
    sourceLangLabel,
    targetLangLabel,
}) => {
    const [copied, setCopied] = useState(false);
    const [exportMenuAnchor, setExportMenuAnchor] = useState<null | HTMLElement>(null);
    const [exporting, setExporting] = useState<ExportFormat | null>(null);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMsg, setSnackbarMsg] = useState('');

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(translatedText);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        } catch {
            setSnackbarMsg('Failed to copy. Please copy manually.');
            setSnackbarOpen(true);
        }
    };

    const handleExportTxt = async () => {
        setExporting('txt');
        await new Promise((r) => setTimeout(r, 500)); // simulate async work
        const content = [
            `=== ${sourceLangLabel.toUpperCase()} — ORIGINAL ===`,
            originalText,
            '',
            `=== ${targetLangLabel.toUpperCase()} — TRANSLATION ===`,
            translatedText,
        ].join('\n');
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        downloadBlob(blob, `translation_${targetLangLabel}.txt`);
        setExporting(null);
        setSnackbarMsg('TXT downloaded!');
        setSnackbarOpen(true);
    };

    const handleExportDocx = async () => {
        setExporting('docx');
        await new Promise((r) => setTimeout(r, 600));
        try {
            const doc = new Document({
                sections: [
                    {
                        properties: {},
                        children: [
                            new Paragraph({ text: `Translation: ${sourceLangLabel} → ${targetLangLabel}`, heading: HeadingLevel.HEADING_1 }),
                            new Paragraph({ text: '' }),
                            new Paragraph({ text: `${sourceLangLabel} — Original`, heading: HeadingLevel.HEADING_2 }),
                            ...originalText.split('\n').map((line) => new Paragraph({ children: [new TextRun(line)] })),
                            new Paragraph({ text: '' }),
                            new Paragraph({ text: `${targetLangLabel} — Translation`, heading: HeadingLevel.HEADING_2 }),
                            ...translatedText.split('\n').map((line) => new Paragraph({ children: [new TextRun(line)] })),
                        ],
                    },
                ],
            });
            const blob = await Packer.toBlob(doc);
            downloadBlob(blob, `translation_${targetLangLabel}.docx`);
            setSnackbarMsg('DOCX downloaded!');
        } catch (e) {
            setSnackbarMsg('Failed to generate DOCX.');
            console.error(e);
        }
        setExporting(null);
        setSnackbarOpen(true);
    };

    const handleExportPdfTranslationOnly = () => {
        setExporting('pdf');
        try {
            const pdf = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4' });
            const margin = 48;
            const pageWidth = pdf.internal.pageSize.getWidth() - margin * 2;
            pdf.setFontSize(18);
            pdf.text(`Translation — ${targetLangLabel}`, margin, 60);
            pdf.setFontSize(11);
            const lines = pdf.splitTextToSize(translatedText, pageWidth);
            pdf.text(lines, margin, 90);
            pdf.save(`translation_${targetLangLabel}.pdf`);
            setSnackbarMsg('PDF downloaded!');
        } catch (e) {
            setSnackbarMsg('Failed to generate PDF.');
            console.error(e);
        }
        setExporting(null);
        setSnackbarOpen(true);
    };

    const handleExportPdfBilingual = () => {
        setExporting('pdf-bilingual');
        try {
            const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
            const margin = 40;
            const pageWidth = pdf.internal.pageSize.getWidth();
            const colWidth = (pageWidth - margin * 3) / 2;

            // Title
            pdf.setFontSize(16);
            pdf.text(`${sourceLangLabel}  ↔  ${targetLangLabel} — Bilingual Translation`, margin, 40);

            // Headers
            pdf.setFontSize(12);
            pdf.setFont('helvetica', 'bold');
            pdf.text(sourceLangLabel, margin, 70);
            pdf.text(targetLangLabel, margin * 2 + colWidth, 70);

            // Divider line
            pdf.setDrawColor(200, 200, 200);
            pdf.line(margin, 78, pageWidth - margin, 78);

            // Content columns
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(10);
            const sourceLines = pdf.splitTextToSize(originalText, colWidth);
            const targetLines = pdf.splitTextToSize(translatedText, colWidth);
            pdf.text(sourceLines, margin, 94);
            pdf.text(targetLines, margin * 2 + colWidth, 94);

            pdf.save(`translation_bilingual_${sourceLangLabel}_${targetLangLabel}.pdf`);
            setSnackbarMsg('Bilingual PDF downloaded!');
        } catch (e) {
            setSnackbarMsg('Failed to generate bilingual PDF.');
            console.error(e);
        }
        setExporting(null);
        setSnackbarOpen(true);
    };

    const handleMenuItemClick = async (format: ExportFormat) => {
        setExportMenuAnchor(null);
        if (format === 'txt') await handleExportTxt();
        else if (format === 'docx') await handleExportDocx();
        else if (format === 'pdf') handleExportPdfTranslationOnly();
        else if (format === 'pdf-bilingual') handleExportPdfBilingual();
    };

    const isExporting = exporting !== null;

    return (
        <Box sx={{ mt: 2 }}>
            {/* Download Progress */}
            {isExporting && (
                <Box sx={{ mb: 1.5 }}>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                        <CircularProgress size={16} />
                        <Typography variant="caption" color="text.secondary">
                            Generating {exporting?.toUpperCase().replace('-', ' ')} file...
                        </Typography>
                    </Stack>
                    <LinearProgress sx={{ borderRadius: 2, height: 6 }} />
                </Box>
            )}

            <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap">
                {/* Copy button */}
                <Tooltip title={copied ? 'Copied!' : 'Copy translated text to clipboard'}>
                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={copied ? <CheckIcon color="success" /> : <ContentCopyIcon />}
                        onClick={handleCopy}
                        color={copied ? 'success' : 'primary'}
                        disabled={isExporting}
                    >
                        {copied ? 'Copied!' : 'Copy Translation'}
                    </Button>
                </Tooltip>

                <Divider orientation="vertical" flexItem />

                {/* Export dropdown */}
                <Button
                    variant="contained"
                    size="small"
                    startIcon={isExporting ? <CircularProgress size={14} color="inherit" /> : <FileDownloadIcon />}
                    onClick={(e) => setExportMenuAnchor(e.currentTarget)}
                    disabled={isExporting}
                >
                    Export
                </Button>
                <Menu
                    anchorEl={exportMenuAnchor}
                    open={Boolean(exportMenuAnchor)}
                    onClose={() => setExportMenuAnchor(null)}
                    PaperProps={{ sx: { minWidth: 220 } }}
                >
                    <MenuItem onClick={() => handleMenuItemClick('txt')} dense>
                        <TextSnippetIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                        <Box>
                            <Typography variant="body2">Plain Text (.txt)</Typography>
                            <Typography variant="caption" color="text.secondary">Translation only</Typography>
                        </Box>
                    </MenuItem>
                    <MenuItem onClick={() => handleMenuItemClick('docx')} dense>
                        <ArticleIcon fontSize="small" sx={{ mr: 1, color: 'primary.main' }} />
                        <Box>
                            <Typography variant="body2">Word Document (.docx)</Typography>
                            <Typography variant="caption" color="text.secondary">Original + Translation, headed</Typography>
                        </Box>
                    </MenuItem>
                    <Divider />
                    <MenuItem onClick={() => handleMenuItemClick('pdf')} dense>
                        <PictureAsPdfIcon fontSize="small" sx={{ mr: 1, color: 'error.main' }} />
                        <Box>
                            <Typography variant="body2">PDF (.pdf)</Typography>
                            <Typography variant="caption" color="text.secondary">Translation only</Typography>
                        </Box>
                    </MenuItem>
                    <MenuItem onClick={() => handleMenuItemClick('pdf-bilingual')} dense>
                        <ViewColumnIcon fontSize="small" sx={{ mr: 1, color: 'secondary.main' }} />
                        <Box>
                            <Typography variant="body2">Bilingual PDF (.pdf)</Typography>
                            <Typography variant="caption" color="text.secondary">
                                Side-by-side {sourceLangLabel} ↔ {targetLangLabel}
                            </Typography>
                            <Chip label="Recommended" size="small" color="secondary" sx={{ ml: 1, height: 16, fontSize: '0.6rem' }} />
                        </Box>
                    </MenuItem>
                </Menu>
            </Stack>

            {/* Snackbar for feedback */}
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={3000}
                onClose={() => setSnackbarOpen(false)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert onClose={() => setSnackbarOpen(false)} severity="success" sx={{ width: '100%' }}>
                    {snackbarMsg}
                </Alert>
            </Snackbar>
        </Box>
    );
};
