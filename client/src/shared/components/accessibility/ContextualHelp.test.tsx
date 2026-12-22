import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ContextualHelp } from './ContextualHelp';

describe('ContextualHelp', () => {
    it('renders a help icon button', () => {
        render(<ContextualHelp title="Test Title" description="Test Description" />);

        const button = screen.getByRole('button', { name: /help about test title/i });
        expect(button).toBeInTheDocument();
    });

    it('opens popover with title and description on click', () => {
        render(<ContextualHelp title="Popover Title" description="Helpful content here" />);

        // Popover content should not be visible initially
        expect(screen.queryByText('Helpful content here')).not.toBeInTheDocument();

        // Click the help icon
        const button = screen.getByRole('button');
        fireEvent.click(button);

        // Content should now be visible
        expect(screen.getByText('Popover Title')).toBeInTheDocument();
        expect(screen.getByText('Helpful content here')).toBeInTheDocument();
    });

    it('has appropriate aria attributes', () => {
        render(<ContextualHelp title="Aria Title" description="Aria desc" />);

        const button = screen.getByRole('button');
        expect(button).toHaveAttribute('aria-label', 'Help about Aria Title');
    });
});
