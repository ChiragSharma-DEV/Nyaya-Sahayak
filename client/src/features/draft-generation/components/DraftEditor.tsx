import React, { useState, useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Grid from '@mui/material/Grid';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import ListItemButton from '@mui/material/ListItemButton';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

import { Document, Packer, Paragraph, TextRun } from 'docx';
import jsPDF from 'jspdf';

import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import TitleIcon from '@mui/icons-material/Title';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HistoryIcon from '@mui/icons-material/History';

import Editor, { useMonaco } from '@monaco-editor/react';

import { DocumentTemplate } from '../types/template.types';
import { CaseFactsFormValues } from '../schemas/caseFacts.schema';
import { Precedent } from '../types/precedent.types';

import CitationPanel, { Citation } from './CitationPanel';

export interface DraftVersion {
    id: string;
    timestamp: Date;
    content: string;
}

interface DraftEditorProps {
    template: DocumentTemplate;
    caseFacts: CaseFactsFormValues;
    precedents: Precedent[];
}

export const DraftEditor: React.FC<DraftEditorProps> = ({ template, caseFacts, precedents }) => {
    const monaco = useMonaco();
    const editorRef = useRef<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any

    const [content, setContent] = useState('');
    const [lastSaved, setLastSaved] = useState<Date | null>(new Date());
    const [activeCitations, setActiveCitations] = useState<Citation[]>(precedents);

    // Versioning
    const [versions, setVersions] = useState<DraftVersion[]>([]);
    const [historyDialogOpen, setHistoryDialogOpen] = useState(false);

    // Exporting
    const [exportAnchorEl, setExportAnchorEl] = useState<null | HTMLElement>(null);
    const [isExporting, setIsExporting] = useState(false);

    const charCount = content.length;
    const wordCount = content.split(/\s+/).filter(word => word.length > 0).length;

    // Generate initial mock draft content
    useEffect(() => {
        let initialText = `# ${template.name.toUpperCase()}\n\n`;
        initialText += `IN THE ${caseFacts.courtName.toUpperCase()}\n`;
        initialText += `CASE NO. ${caseFacts.caseNumber}\n\n`;

        initialText += `BETWEEN:\n`;
        initialText += `**${caseFacts.petitionerName}** ... PETITIONER\n\n`;
        initialText += `AND\n`;
        initialText += `**${caseFacts.respondentName}** ... RESPONDENT\n\n`;

        initialText += `## FACTS OF THE CASE\n`;
        initialText += `${caseFacts.factsDescription}\n\n`;

        if (precedents.length > 0) {
            initialText += `## LEGAL PRECEDENTS RELIED UPON\n`;
            precedents.forEach((p, index) => {
                initialText += `${index + 1}. **${p.title}** (${p.court}, ${p.date})\n`;
                initialText += `   > ${p.summary}\n`;
                if (p.url) {
                    initialText += `   [View Source](${p.url})\n`;
                }
                initialText += `\n`;
            });
        }

        initialText += `## PRAYER / RELIEF SOUGHT\n`;
        initialText += `${caseFacts.reliefSought}\n\n`;

        initialText += `---------------------------------------------------\n`;
        initialText += `PLACE: \n`;
        initialText += `DATE: ${new Date().toLocaleDateString()}\n`;
        initialText += `\n[SIGNATURE OF COUNSEL]`;

        setContent(initialText);
    }, [template, caseFacts, precedents]);

    // Simulated Auto-save
    useEffect(() => {
        const timer = setTimeout(() => {
            setLastSaved(new Date());
        }, 3000); // Auto-save 3 seconds after last edit

        return () => clearTimeout(timer);
    }, [content]);

    const handleEditorDidMount = (editor: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
        editorRef.current = editor;
    };

    const handleEditorChange = (value: string | undefined) => {
        if (value !== undefined) {
            setContent(value);
        }
    };

    const insertFormatting = (prefix: string, suffix: string = '') => {
        if (!editorRef.current || !monaco) return;

        const editor = editorRef.current;
        const selection = editor.getSelection();

        if (selection) {
            const selectedText = editor.getModel().getValueInRange(selection);
            const textToInsert = suffix ? `${prefix}${selectedText}${suffix}` : `${prefix}${selectedText}`;

            editor.executeEdits('formatting', [{
                range: selection,
                text: textToInsert,
                forceMoveMarkers: true
            }]);

            editor.focus();
        }
    };

    const insertCitationText = (formattedCitation: string) => {
        if (!editorRef.current || !monaco) return;

        const editor = editorRef.current;
        const position = editor.getPosition();

        if (position) {
            editor.executeEdits('citation-insert', [{
                range: new monaco.Range(
                    position.lineNumber,
                    position.column,
                    position.lineNumber,
                    position.column
                ),
                text: formattedCitation,
                forceMoveMarkers: true
            }]);
            editor.focus();
        }
    };

    const handleSaveVersion = () => {
        const newVersion: DraftVersion = {
            id: `v-${Date.now()}`,
            timestamp: new Date(),
            content
        };
        setVersions(prev => [newVersion, ...prev]);
        setLastSaved(new Date());
    };

    const handleRestoreVersion = (versionContent: string) => {
        setContent(versionContent);
        setHistoryDialogOpen(false);
    };

    const handleExportWord = async () => {
        setExportAnchorEl(null);
        setIsExporting(true);
        try {
            // Very simple markdown-to-docx stripping for mockup purposes
            const doc = new Document({
                sections: [{
                    properties: {},
                    children: content.split('\n').map(line =>
                        new Paragraph({
                            children: [new TextRun(line.replace(/\*\*/g, '').replace(/#/g, '').trim())]
                        })
                    )
                }]
            });
            const blob = await Packer.toBlob(doc);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${template.name.replace(/\s+/g, '_')}_Draft.docx`;
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error(error);
        } finally {
            setIsExporting(false);
        }
    };

    const handleExportPdf = () => {
        setExportAnchorEl(null);
        setIsExporting(true);
        try {
            const pdf = new jsPDF({
                orientation: 'p',
                unit: 'pt',
                format: 'a4'
            });
            const margin = 40;
            const strippedContent = content.replace(/\*\*/g, '').replace(/#/g, '');
            const textLines = pdf.splitTextToSize(strippedContent, pdf.internal.pageSize.getWidth() - margin * 2);
            pdf.text(textLines, margin, margin);
            pdf.save(`${template.name.replace(/\s+/g, '_')}_Draft.pdf`);
        } catch (error) {
            console.error(error);
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <>
            <Grid container spacing={2}>
                {/* Editor Container (Left) */}
                <Grid item xs={12} md={8}>
                    <Card variant="outlined" sx={{ height: '700px', display: 'flex', flexDirection: 'column' }}>
                        {/* Toolbar */}
                        <Box sx={{ p: 1, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Stack direction="row" spacing={1}>
                                <Tooltip title="Bold (**text**)">
                                    <IconButton aria-label="Format bold" onClick={() => insertFormatting('**', '**')} size="small">
                                        <FormatBoldIcon />
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Italic (*text*)">
                                    <IconButton aria-label="Format italic" onClick={() => insertFormatting('*', '*')} size="small">
                                        <FormatItalicIcon />
                                    </IconButton>
                                </Tooltip>
                                <Divider orientation="vertical" flexItem />
                                <Tooltip title="Heading (# Header)">
                                    <IconButton aria-label="Format heading" onClick={() => insertFormatting('# ')} size="small">
                                        <TitleIcon />
                                    </IconButton>
                                </Tooltip>
                            </Stack>

                            <Stack direction="row" spacing={1} alignItems="center">
                                <Tooltip title="Version History">
                                    <span>
                                        <IconButton
                                            aria-label="View version history"
                                            color="primary"
                                            onClick={() => setHistoryDialogOpen(true)}
                                            disabled={versions.length === 0}
                                            size="small"
                                        >
                                            <HistoryIcon />
                                        </IconButton>
                                    </span>
                                </Tooltip>
                                <Button
                                    variant="outlined"
                                    color="primary"
                                    size="small"
                                    onClick={handleSaveVersion}
                                >
                                    Save Version
                                </Button>
                                <Button variant="contained" color="primary" size="small">
                                    Export ...
                                </Button>
                            </Stack>
                        </Box>

                        {/* Editor Main */}
                        <Box sx={{ flexGrow: 1, position: 'relative' }}>
                            <Editor
                                height="100%"
                                defaultLanguage="markdown"
                                value={content}
                                theme="light"
                                onChange={handleEditorChange}
                                onMount={handleEditorDidMount}
                                options={{
                                    minimap: { enabled: false },
                                    wordWrap: 'on',
                                    lineNumbers: 'off',
                                    padding: { top: 24, bottom: 24 },
                                    fontSize: 14,
                                    fontFamily: "'Inter', 'Segoe UI', sans-serif"
                                }}
                            />
                        </Box>

                        {/* Footer / Status Bar */}
                        <Box sx={{ p: 1.5, borderTop: 1, borderColor: 'divider', bgcolor: 'grey.50', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" color="text.secondary">
                                {wordCount} words  |  {charCount} characters
                            </Typography>

                            <Stack direction="row" spacing={1} alignItems="center">
                                {lastSaved && (
                                    <>
                                        <CheckCircleOutlineIcon color="success" sx={{ fontSize: 16 }} />
                                        <Typography variant="caption" color="text.secondary">
                                            Auto-saved at {lastSaved.toLocaleTimeString()}
                                        </Typography>
                                    </>
                                )}
                            </Stack>
                        </Box>
                    </Card>
                </Grid>

                {/* Citation Panel Container (Right) */}
                <Grid item xs={12} md={4}>
                    <CitationPanel
                        citations={activeCitations}
                        onUpdateCitations={setActiveCitations}
                        onInsertToEditor={insertCitationText}
                    />
                </Grid>
            </Grid>

            {/* Version History Dialog */}
            <Dialog
                open={historyDialogOpen}
                onClose={() => setHistoryDialogOpen(false)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>Version History</DialogTitle>
                <DialogContent dividers>
                    {versions.length === 0 ? (
                        <Typography color="text.secondary" align="center" sx={{ py: 3 }}>
                            No versions saved yet.
                        </Typography>
                    ) : (
                        <List disablePadding>
                            {versions.map((v, index) => (
                                <React.Fragment key={v.id}>
                                    <ListItem disablePadding>
                                        <ListItemButton onClick={() => handleRestoreVersion(v.content)}>
                                            <ListItemText
                                                primary={`Version ${versions.length - index}`}
                                                secondary={`Saved on ${v.timestamp.toLocaleDateString()} at ${v.timestamp.toLocaleTimeString()}`}
                                            />
                                            <Button size="small" variant="outlined">Restore</Button>
                                        </ListItemButton>
                                    </ListItem>
                                    {index < versions.length - 1 && <Divider />}
                                </React.Fragment>
                            ))}
                        </List>
                    )}
                </DialogContent>
            </Dialog>

            {/* Export Menu */}
            <Menu
                anchorEl={exportAnchorEl}
                open={Boolean(exportAnchorEl)}
                onClose={() => setExportAnchorEl(null)}
            >
                <MenuItem onClick={handleExportPdf}>
                    Export as .PDF
                </MenuItem>
                <MenuItem onClick={handleExportWord}>
                    Export as .DOCX
                </MenuItem>
                <Divider />
                <MenuItem onClick={() => { setExportAnchorEl(null); window.print(); }}>
                    Print Preview
                </MenuItem>
            </Menu>

            {/* Export Progress Snackbar */}
            <Snackbar open={isExporting} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert icon={<CircularProgress size={20} />} severity="info" sx={{ width: '100%', alignItems: 'center' }}>
                    Generating document... Please wait.
                </Alert>
            </Snackbar>
        </>
    );
};

export default DraftEditor;
