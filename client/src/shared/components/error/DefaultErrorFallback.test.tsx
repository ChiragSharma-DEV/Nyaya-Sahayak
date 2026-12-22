import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DefaultErrorFallback } from './DefaultErrorFallback';

describe('DefaultErrorFallback', () => {
    const mockError = new Error('Test error message');
    mockError.stack = 'Mock stack trace';

    const mockReset = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders default error message and Try Again button', () => {
        render(<DefaultErrorFallback error={mockError} resetErrorBoundary={mockReset} />);

        expect(screen.getByText('Something went wrong')).toBeInTheDocument();
        expect(screen.getByText(/We encountered an unexpected error/i)).toBeInTheDocument();

        const tryAgainBtn = screen.getByRole('button', { name: /try again/i });
        expect(tryAgainBtn).toBeInTheDocument();

        fireEvent.click(tryAgainBtn);
        expect(mockReset).toHaveBeenCalledTimes(1);
    });

    it('renders Contact Support button when showContactSupport is true', () => {
        render(<DefaultErrorFallback error={mockError} resetErrorBoundary={mockReset} showContactSupport={true} />);

        const supportBtn = screen.getByRole('button', { name: /contact support/i });
        expect(supportBtn).toBeInTheDocument();
    });

    it('hides Contact Support button when showContactSupport is false', () => {
        render(<DefaultErrorFallback error={mockError} resetErrorBoundary={mockReset} showContactSupport={false} />);

        const supportBtn = screen.queryByRole('button', { name: /contact support/i });
        expect(supportBtn).not.toBeInTheDocument();
    });

    it('displays error details in development mode', () => {
        const originalEnv = process.env.NODE_ENV;
        process.env.NODE_ENV = 'development';

        render(<DefaultErrorFallback error={mockError} resetErrorBoundary={mockReset} />);

        expect(screen.getByText(/Test error message/)).toBeInTheDocument();
        expect(screen.getByText(/Mock stack trace/)).toBeInTheDocument();

        process.env.NODE_ENV = originalEnv;
    });
});
