import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

import { DocumentUpload } from '../DocumentUpload';

describe('DocumentUpload', () => {
    it('renders correctly with default instructions', () => {
        render(<DocumentUpload />);

        expect(screen.getByText('Drag & drop files here')).toBeInTheDocument();
        expect(screen.getByText('or click to select files')).toBeInTheDocument();
        expect(screen.getByText(/Supported formats/)).toBeInTheDocument();
    });
});
