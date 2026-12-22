import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import React from 'react';

import { FeatureErrorBoundary } from './FeatureErrorBoundary';

// Component that throws an error for testing boundaries
const ProblemChild = () => {
    throw new Error('Test Feature Error');
    return <div>Normal Content</div>;
};

// Silence React console.errors during expected boundary tests
const originalConsoleError = console.error;
beforeAll(() => {
    console.error = vi.fn();
});

afterAll(() => {
    console.error = originalConsoleError;
});

describe('FeatureErrorBoundary', () => {
    it('renders children when there is no error', () => {
        render(
            <FeatureErrorBoundary>
                <div>Safe Content</div>
            </FeatureErrorBoundary>
        );

        expect(screen.getByText('Safe Content')).toBeInTheDocument();
    });

    it('catches errors and renders fallback with custom feature name', () => {
        render(
            <FeatureErrorBoundary featureName="Billing Panel">
                <ProblemChild />
            </FeatureErrorBoundary>
        );

        // Verify custom title is applied
        expect(screen.getByText('Billing Panel Error')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();

        // Ensure child content is not rendered
        expect(screen.queryByText('Safe Content')).not.toBeInTheDocument();
    });

    it('uses default title when feature name is not provided', () => {
        render(
            <FeatureErrorBoundary>
                <ProblemChild />
            </FeatureErrorBoundary>
        );

        expect(screen.getByText('Feature Unavailable')).toBeInTheDocument();
    });
});
