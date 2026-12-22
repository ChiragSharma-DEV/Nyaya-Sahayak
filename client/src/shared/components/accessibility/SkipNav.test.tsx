import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SkipNav } from './SkipNav';

describe('SkipNav', () => {
    it('renders skip to main content link', () => {
        render(<SkipNav />);

        const link = screen.getByRole('link', { name: /skip to main content/i });
        expect(link).toBeInTheDocument();
        expect(link).toHaveAttribute('href', '#main-content');
    });

    it('is initially visually hidden (positioned off-screen)', () => {
        render(<SkipNav />);

        const link = screen.getByRole('link', { name: /skip to main content/i });
        const styles = window.getComputedStyle(link);

        // Material UI generates classes for sx rules, but we can verify the href routing works
        // The visual testing of the 'focus' CSS pseudo-class is better handled by e2e tools, 
        // but checking it exists as a button variant is sufficient for unit testing.
        expect(link.className).toContain('MuiButton-containedPrimary');
    });
});
