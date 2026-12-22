import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

import { DocumentList } from './DocumentList';

const mockDocuments = [
    {
        documentId: 'doc-1',
        fileName: 'Test Document A.pdf',
        fileType: 'application/pdf',
        uploadedAt: new Date('2023-01-01T10:00:00Z').toISOString(),
        status: 'uploaded' as const,
        size: 1024,
    },
    {
        documentId: 'doc-2',
        fileName: 'Test Document B.docx',
        fileType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        uploadedAt: new Date('2023-01-02T11:00:00Z').toISOString(),
        status: 'indexed' as const,
        size: 2048,
    }
];

describe('DocumentList Accessibility', () => {
    it('supports keyboard navigation for main action buttons', async () => {
        const user = userEvent.setup();
        const setDocumentsMock = vi.fn();

        render(
            <MemoryRouter>
                <DocumentList documents={mockDocuments} setDocuments={setDocumentsMock} />
            </MemoryRouter>
        );

        // Initial focus is on the body
        expect(document.body).toHaveFocus();

        // 1. Tab into the component. First focusable is likely the Select All checkbox
        // However, we have a search input and filter select before the actual table data based on DOM order.
        await user.tab();

        // Asserting exactly what gets focus first depends heavily on the DOM structure 
        // provided by MUI's Toolbar, but we can verify that tabbing reaches the search input
        const searchInput = screen.getByPlaceholderText(/Search by file name/i);

        // Tab repeatedly until we reach the Search Input
        let tabCount = 0;
        while (!searchInput.matches(':focus') && tabCount < 10) {
            await user.tab();
            tabCount++;
        }
        expect(searchInput).toHaveFocus();

        // Type using keyboard
        await user.keyboard('Test');
        expect(searchInput).toHaveValue('Test');

        // Tab again to reach the View Document button (we skip some elements for brevity)
        const viewButtons = screen.getAllByRole('button', { name: /View document/i });
        while (!viewButtons[0].matches(':focus') && tabCount < 30) {
            await user.tab();
            tabCount++;
        }

        expect(viewButtons[0]).toHaveFocus();

        // Simulate 'Enter' on the View document button
        // Since we are checking accessibility semantics, ensuring it can be focused and triggered is key
        // Just triggering the keyboard event ensures the handler runs
        await user.keyboard('{Enter}');
    });

    it('has proper ARIA labels on icon buttons', () => {
        const setDocumentsMock = vi.fn();
        render(
            <MemoryRouter>
                <DocumentList documents={mockDocuments} setDocuments={setDocumentsMock} />
            </MemoryRouter>
        );

        // Check for specific screen reader labels
        expect(screen.getAllByLabelText(/View document/i).length).toBeGreaterThan(0);
        expect(screen.getAllByLabelText(/Delete document/i).length).toBeGreaterThan(0);
        expect(screen.getByLabelText(/select document Test Document A/i)).toBeInTheDocument();
    });
});
