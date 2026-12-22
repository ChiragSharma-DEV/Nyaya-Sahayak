import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import ContradictionAnalysisPage from '../pages/ContradictionAnalysisPage';
import ContradictionAnalysisReportPage from '../pages/ContradictionAnalysisReportPage';
import { ROUTE_PATHS } from '@app/routes/routePaths';
import type { DocumentData } from '@app/routes/AppRouter';

const mockDocuments: DocumentData[] = [
    {
        documentId: 'doc-1',
        fileName: 'Witness Statement A',
        fileType: 'pdf',
        uploadedAt: new Date().toISOString(),
        status: 'indexed',
        size: 1024,
    },
    {
        documentId: 'doc-2',
        fileName: 'Police Report B',
        fileType: 'pdf',
        uploadedAt: new Date().toISOString(),
        status: 'indexed',
        size: 2048,
    }
];

describe('Contradiction Analysis Flow', () => {
    it('allows a user to select documents, configure analysis, and view the report', async () => {
        const user = userEvent.setup({ delay: null });

        render(
            <MemoryRouter initialEntries={[ROUTE_PATHS.contradictionAnalysis]}>
                <Routes>
                    <Route
                        path={ROUTE_PATHS.contradictionAnalysis}
                        element={<ContradictionAnalysisPage documents={mockDocuments} />}
                    />
                    <Route
                        path={ROUTE_PATHS.contradictionAnalysisReport}
                        element={<ContradictionAnalysisReportPage />}
                    />
                </Routes>
            </MemoryRouter>
        );

        // 1. Initial State: Analysis button should be disabled because no docs are selected
        const submitBtn = screen.getByRole('button', { name: /start analysis/i });
        expect(submitBtn).toBeDisabled();

        // 2. Select Documents
        // Click the checkboxes for the two documents
        const checkboxes = screen.getAllByRole('checkbox');
        // The first usually is "Select All" if there's a table header, but let's just click the specific document rows
        // Assume document titles are row identifiers or the checkboxes themselves are reachable

        // Find row checkboxes (skip potentially the "select all" in header if there is one)
        // If there are 3 checkboxes (1 header, 2 rows), click the 2 rows
        if (checkboxes.length >= 2) {
            await act(async () => {
                await user.click(checkboxes[checkboxes.length - 1]!);
                await user.click(checkboxes[checkboxes.length - 2]!);
            });
        }

        // 3. Select Analysis Type (MUI Select)
        const selectElement = screen.getByRole('combobox', { name: /analysis type/i });
        await act(async () => {
            await user.click(selectElement);
        });

        const option = await screen.findByRole('option', { name: /witness vs police statement/i });
        await act(async () => {
            await user.click(option);
        });

        // Add some notes
        await act(async () => {
            await user.type(screen.getByRole('textbox', { name: /optional notes/i }), 'Check for timeline differences');
        });

        // 4. Submit Form
        expect(submitBtn).not.toBeDisabled();
        await act(async () => {
            await user.click(submitBtn);
        });

        // 5. Verify Processing State
        expect(screen.getByText(/processing content/i)).toBeInTheDocument();

        // 6. Verify Navigation to Report Page
        // ContradictionAnalysisReportPage should now be rendered
        await waitFor(() => {
            expect(screen.getByText(/analysis report/i)).toBeInTheDocument();
        }, { timeout: 4000 });

        // Check if report elements are present (the mock generates contradictions)
        expect(screen.getByText(/summary statistics/i)).toBeInTheDocument();
        expect(screen.getByText(/contradictions/i)).toBeInTheDocument();
    });
});
