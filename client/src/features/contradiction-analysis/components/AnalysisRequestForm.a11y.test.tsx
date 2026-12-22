import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

import { AnalysisRequestForm } from './AnalysisRequestForm';

describe('AnalysisRequestForm Accessibility', () => {
    it('handles focus management and form validation correctly', async () => {
        const user = userEvent.setup();

        // Render with enough docs to enable the form
        render(
            <MemoryRouter>
                <AnalysisRequestForm selectedDocs={[{ documentId: '1', fileName: 'A', fileType: 'pdf', status: 'indexed', uploadedAt: '', pageCount: 10, ownerId: 'user1', sharedWith: [] }, { documentId: '2', fileName: 'B', fileType: 'pdf', status: 'indexed', uploadedAt: '', pageCount: 5, ownerId: 'user1', sharedWith: [] }]} />
            </MemoryRouter>
        );

        expect(document.body).toHaveFocus();

        // Tab into the form
        // First focusable element should be the Select component for Analysis Type
        await user.tab();

        // In MUI v5, the Select component renders a hidden input and a visible button (combobox)
        // that receives focus. 
        const combobox = screen.getByRole('combobox');
        expect(combobox).toHaveFocus();

        // Tab to the next input: 'Optional Notes'
        await user.tab();
        const notesInput = screen.getByRole('textbox', { name: /Optional Notes/i });
        expect(notesInput).toHaveFocus();

        // Tab to the submit button
        await user.tab();
        const submitBtn = screen.getByRole('button', { name: /Start Analysis/i });
        expect(submitBtn).toHaveFocus();

        // Try to submit the form
        await user.click(submitBtn);

        // Validation should fail (Analysis Type is empty)
        expect(await screen.findByText(/Please select an Analysis Type before proceeding/i)).toBeInTheDocument();

        // Check that required properties are set on the input correctly
        const comboboxInput = screen.getByRole('combobox');
        expect(comboboxInput).toBeRequired();

        const notesTextbox = screen.getByRole('textbox', { name: /Optional Notes/i });
        expect(notesTextbox).toBeInTheDocument();
    });

    it('disables interactions properly when requirements are not met', async () => {
        const user = userEvent.setup();

        // Render with merely 1 doc (requires 2)
        render(
            <MemoryRouter>
                <AnalysisRequestForm selectedDocs={[{ documentId: '1', fileName: 'A', fileType: 'pdf', status: 'indexed', uploadedAt: '', pageCount: 10, ownerId: 'user1', sharedWith: [] }]} />
            </MemoryRouter>
        );

        // The alert should be present
        expect(screen.getByText(/Please select at least 2 indexed documents/i)).toBeInTheDocument();

        // The inputs and buttons should be disabled, meaning tabbing through them should skip them
        await user.tab();

        // It should NOT focus the combobox or textbox because they are disabled
        const combobox = screen.queryByRole('combobox');
        const submitBtn = screen.getByRole('button', { name: /Start Analysis/i });

        // If combobox exists (MUI might not render it as combobox if disabled), ensure it's not focused
        if (combobox) expect(combobox).not.toHaveFocus();
        expect(submitBtn).not.toHaveFocus();
        expect(submitBtn).toBeDisabled();
    });
});
