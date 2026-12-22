import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FullPageLoader } from './FullPageLoader';

describe('FullPageLoader', () => {
    it('renders with default label', () => {
        render(<FullPageLoader />);

        // Check if the default "Loading..." text is present
        expect(screen.getByText('Loading...')).toBeInTheDocument();

        // Check accessibility attributes
        const container = screen.getByRole('status');
        expect(container).toHaveAttribute('aria-busy', 'true');
        expect(container).toHaveAttribute('aria-live', 'polite');
    });

    it('renders with custom label', () => {
        render(<FullPageLoader label="Processing document..." />);

        // Check if custom text is present
        expect(screen.getByText('Processing document...')).toBeInTheDocument();
    });
});
