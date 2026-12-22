import DownloadIcon from '@mui/icons-material/Download';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React, { useState } from 'react';

import type { LegalCase } from '../types';

interface ExportResultsPanelProps {
    selectedCases: LegalCase[];
    isExporting: boolean;
    setIsExporting: (exporting: boolean) => void;
    onClearSelection: () => void;
}

export const ExportResultsPanel: React.FC<ExportResultsPanelProps> = ({
    selectedCases,
    isExporting,
    setIsExporting,
    onClearSelection
}) => {
    const [exportingAs, setExportingAs] = useState<'json' | 'csv' | 'pdf' | null>(null);

    const formatTimestamp = () => new Date().toISOString().replace(/[:.]/g, '-');

    const handleExportJson = async () => {
        setExportingAs('json');
        setIsExporting(true);
        await new Promise(resolve => setTimeout(resolve, 800)); // Simulate delay

        const dataStr = JSON.stringify(selectedCases.map(c => ({
            caseName: c.caseName,
            court: c.court,
            date: c.date,
            citation: c.citation,
            relevanceScore: c.relevanceScore,
            summary: c.summary
        })), null, 2);

        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `legal_results_${formatTimestamp()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        setExportingAs(null);
        setIsExporting(false);
    };

    const escapeCSV = (str: string | number | null | undefined) => {
        if (str == null) return '""';
        const StringVal = String(str);
        const escapedStr = StringVal.replace(/"/g, '""');
        return `"${escapedStr}"`;
    };

    const handleExportCsv = async () => {
        setExportingAs('csv');
        setIsExporting(true);
        await new Promise(resolve => setTimeout(resolve, 800));

        const headers = ['Case Name', 'Court', 'Date', 'Citation', 'Relevance Score', 'Summary'];
        const rows = selectedCases.map(c => [
            c.caseName,
            c.court,
            c.date,
            c.citation,
            c.relevanceScore,
            c.summary
        ]);

        const csvContent = [
            headers.map(escapeCSV).join(','),
            ...rows.map(row => row.map(escapeCSV).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `legal_results_${formatTimestamp()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        setExportingAs(null);
        setIsExporting(false);
    };

    const handleExportPdf = async () => {
        setExportingAs('pdf');
        setIsExporting(true);
        await new Promise(resolve => setTimeout(resolve, 800));

        // Simple blob HTML export for browser printing
        const printHtml = `
      <html>
        <head>
          <title>Legal Research Results</title>
          <style>
            body { font-family: sans-serif; line-height: 1.6; padding: 2rem; }
            .case { border-bottom: 1px solid #ccc; padding-bottom: 2rem; margin-bottom: 2rem; }
            .meta { color: #555; font-size: 0.9em; margin-bottom: 1rem; }
          </style>
        </head>
        <body>
          <h1>Legal Research Results (${selectedCases.length} records)</h1>
          ${selectedCases.map(c => `
            <div class="case">
              <h2>${c.caseName}</h2>
              <div class="meta">
                <strong>Citation:</strong> ${c.citation} | 
                <strong>Court:</strong> ${c.court} | 
                <strong>Date:</strong> ${new Date(c.date).toLocaleDateString()} | 
                <strong>Relevance:</strong> ${c.relevanceScore}%
              </div>
              <p><strong>Summary:</strong><br/>${c.summary}</p>
            </div>
          `).join('')}
        </body>
      </html>
    `;

        const blob = new Blob([printHtml], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);

        // Open in new window/tab to allow user to use browser's native print to PDF
        const printWindow = window.open(url, '_blank');
        if (printWindow) {
            printWindow.onload = () => {
                printWindow.print();
            };
        }

        // Cleanup timeout logic because we cannot natively detect when print dialog closes 
        setTimeout(() => { URL.revokeObjectURL(url); }, 60000);

        setExportingAs(null);
        setIsExporting(false);
    };

    const handleClearSelection = () => {
        if (selectedCases.length > 5) {
            if (!window.confirm(`Are you sure you want to clear all ${selectedCases.length} selected cases?`)) {
                return;
            }
        }
        onClearSelection();
    };

    const hasSelection = selectedCases.length > 0;

    return (
        <Paper
            variant="outlined"
            sx={{
                p: 2,
                mt: 2,
                mb: 2,
                bgcolor: 'background.paper',
                boxShadow: 2,
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 2,
                position: 'sticky',
                top: 16,
                zIndex: 10,
                opacity: hasSelection ? 1 : 0.6,
                pointerEvents: isExporting ? 'none' : 'auto'
            }}
        >
            <Stack direction="row" spacing={2} alignItems="center">
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.900' }}>
                    {selectedCases.length} result{selectedCases.length !== 1 ? 's' : ''} selected
                </Typography>
                {hasSelection && !isExporting && (
                    <Button
                        variant="text"
                        size="small"
                        color="inherit"
                        onClick={handleClearSelection}
                        sx={{ fontSize: '0.75rem', py: 0 }}
                        aria-label="Clear selection"
                    >
                        Clear Selection
                    </Button>
                )}
            </Stack>

            <Stack direction="row" spacing={2} flexWrap="wrap">
                <Button
                    variant="contained"
                    size="small"
                    onClick={handleExportJson}
                    disabled={!hasSelection || isExporting}
                    startIcon={exportingAs === 'json' ? <CircularProgress size={16} /> : <DownloadIcon />}
                    aria-label="Export exact findings as JSON"
                >
                    JSON
                </Button>
                <Button
                    variant="contained"
                    size="small"
                    onClick={handleExportCsv}
                    disabled={!hasSelection || isExporting}
                    startIcon={exportingAs === 'csv' ? <CircularProgress size={16} /> : <DownloadIcon />}
                    aria-label="Export exact findings as CSV"
                >
                    CSV
                </Button>
                <Button
                    variant="contained"
                    color="secondary"
                    size="small"
                    onClick={handleExportPdf}
                    disabled={!hasSelection || isExporting}
                    startIcon={exportingAs === 'pdf' ? <CircularProgress size={16} /> : <DownloadIcon />}
                    aria-label="Export exact findings as PDF"
                >
                    PDF (Print)
                </Button>
            </Stack>
        </Paper>
    );
};
