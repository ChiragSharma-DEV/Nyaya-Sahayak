import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { DocumentUpload } from '@shared/components/ui/DocumentUpload';

describe('Document Upload Flow', () => {
    it('allows user to drag and drop files and displays simulated upload progress', async () => {
        const user = userEvent.setup({ delay: null });
        const onFilesChange = vi.fn();

        render(<DocumentUpload onFilesChange={onFilesChange} />);

        // Verify the dropzone text is present
        expect(screen.getByText(/Drag & drop files here/i)).toBeInTheDocument();

        // Create a fake file
        const file = new File(['dummy content'], 'test_contract.pdf', { type: 'application/pdf' });

        // Find input and simulate uplaod bypassing strict drop event which requires deep firing
        // The easiest way to trigger react-dropzone is getting the hidden input and uploading via userEvent
        const uploader = document.querySelector('input[type="file"]') as HTMLInputElement;

        await act(async () => {
            await user.upload(uploader, file);
        });

        // The file should now be listed with 'uploading' progress bar
        expect(screen.getByText('test_contract.pdf')).toBeInTheDocument();

        // Progress bar should be present
        const progressbar = screen.getByRole('progressbar');
        expect(progressbar).toBeInTheDocument();

        // Fast-forward wait for completion
        // The mock upload interval takes at most 2 seconds, so standard wait For timeout of 3000ms is sufficient
        await waitFor(() => {
            expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
        }, { timeout: 3000 });

        // The onFilesChange callback should have been called
        expect(onFilesChange).toHaveBeenCalledTimes(5); // Called multiple times due to progress states

        // Verify delete function
        const deleteBtn = screen.getByRole('button', { name: /delete/i });
        await act(async () => {
            await user.click(deleteBtn);
        });

        expect(screen.queryByText('test_contract.pdf')).not.toBeInTheDocument();
    });
});
