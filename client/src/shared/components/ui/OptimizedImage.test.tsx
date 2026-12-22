import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { OptimizedImage } from './OptimizedImage';

describe('OptimizedImage', () => {
    it('renders an img element with basic props', () => {
        render(<OptimizedImage src="/test.jpg" alt="A test image" loading="eager" />);

        const img = screen.getByRole('img');
        expect(img).toBeInTheDocument();
        expect(img).toHaveAttribute('src', '/test.jpg');
        expect(img).toHaveAttribute('alt', 'A test image');
        expect(img).toHaveAttribute('loading', 'eager');
    });

    it('renders a picture element with webp source when webpSrc is provided', () => {
        const { container } = render(
            <OptimizedImage
                src="/test.jpg"
                webpSrc="/test.webp"
                alt="WebP test"
            />
        );

        // Verify picture tag exists
        const picture = container.querySelector('picture');
        expect(picture).toBeInTheDocument();

        // Verify source tag exists and has correct attributes
        const source = container.querySelector('source');
        expect(source).toBeInTheDocument();
        expect(source).toHaveAttribute('srcSet', '/test.webp');
        expect(source).toHaveAttribute('type', 'image/webp');

        // Verify fallback img exists within picture
        const img = screen.getByRole('img');
        expect(img).toBeInTheDocument();
        expect(img).toHaveAttribute('src', '/test.jpg');
    });

    it('applies default loading="lazy" attribute', () => {
        render(<OptimizedImage src="/test.jpg" alt="Lazy image" />);

        const img = screen.getByRole('img');
        expect(img).toHaveAttribute('loading', 'lazy');
        expect(img).toHaveAttribute('decoding', 'async');
    });
});
