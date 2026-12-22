import { render, screen } from '@testing-library/react';
import { expect, describe, it } from 'vitest';

import { BrowserRouter } from 'react-router-dom';
import { ContradictionReportViewer } from './ContradictionReportViewer';

import type { ContradictionReport } from '../types/analysis.types';


const mockReport: ContradictionReport = {
    reportId: 'rep-001',
    documentIds: ['doc-1', 'doc-2'],
    generatedAt: new Date().toISOString(),
    contradictions: [
        {
            contradictionId: 'c1',
            severity: 'critical',
            description: 'Critical contradiction test',
            confidence: 0.95,
            evidence: [
                {
                    documentId: 'doc-1',
                    pageNumber: 1,
                    lineNumbers: [1, 2],
                    text: 'Evidence 1'
                }
            ]
        },
        {
            contradictionId: 'c2',
            severity: 'moderate',
            description: 'Moderate contradiction test',
            confidence: 0.85,
            evidence: [
                {
                    documentId: 'doc-2',
                    pageNumber: 2,
                    lineNumbers: [3, 4],
                    text: 'Evidence 2'
                }
            ]
        },
        {
            contradictionId: 'c3',
            severity: 'minor',
            description: 'Minor contradiction test',
            confidence: 0.75,
            evidence: [
                {
                    documentId: 'doc-1',
                    pageNumber: 3,
                    lineNumbers: [5, 6],
                    text: 'Evidence 3'
                }
            ]
        }
    ]
};

const emptyReport: ContradictionReport = {
    reportId: 'rep-002',
    documentIds: ['doc-1'],
    generatedAt: new Date().toISOString(),
    contradictions: []
};

describe('ContradictionReportViewer', () => {
    it('renders a message when no contradictions are present', () => {
        render(
            <BrowserRouter>
                <ContradictionReportViewer report={emptyReport} />
            </BrowserRouter>
        );
        expect(screen.getByText('No contradictions found in this report.')).toBeInTheDocument();
    });

    it('renders summary statistics correctly', () => {
        render(
            <BrowserRouter>
                <ContradictionReportViewer report={mockReport} />
            </BrowserRouter>
        );

        // Summary checks
        expect(screen.getByText('Summary')).toBeInTheDocument();
        expect(screen.getByText(/Total:\s*3/)).toBeInTheDocument();
        expect(screen.getByText(/Critical:\s*1/)).toBeInTheDocument();
        expect(screen.getByText(/Moderate:\s*1/)).toBeInTheDocument();
        expect(screen.getByText(/Minor:\s*1/)).toBeInTheDocument();
    });

    it('renders contradictions grouped by severity', () => {
        render(
            <BrowserRouter>
                <ContradictionReportViewer report={mockReport} />
            </BrowserRouter>
        );

        // Group headers
        expect(screen.getByText('Critical Contradictions')).toBeInTheDocument();
        expect(screen.getByText('Moderate Contradictions')).toBeInTheDocument();
        expect(screen.getByText('Minor Contradictions')).toBeInTheDocument();

        // Descriptions
        expect(screen.getByText('Critical contradiction test')).toBeInTheDocument();
        expect(screen.getByText('Moderate contradiction test')).toBeInTheDocument();
        expect(screen.getByText('Minor contradiction test')).toBeInTheDocument();
    });

    it('renders confidence scores correctly', () => {
        render(
            <BrowserRouter>
                <ContradictionReportViewer report={mockReport} />
            </BrowserRouter>
        );
        expect(screen.getByText(/95%/)).toBeInTheDocument();
        expect(screen.getByText(/85%/)).toBeInTheDocument();
        expect(screen.getByText(/75%/)).toBeInTheDocument();
    });
});
