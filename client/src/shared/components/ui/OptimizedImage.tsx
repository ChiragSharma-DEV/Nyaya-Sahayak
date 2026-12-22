import React from 'react';
import { Box, BoxProps } from '@mui/material';

export interface OptimizedImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
    src: string;
    webpSrc?: string;
    alt: string;
    containerProps?: BoxProps;
}

/**
 * OptimizedImage
 * 
 * Reusable component to handle modern image practices:
 * 1. Uses <picture> to provide WebP format where supported
 * 2. Implements native loading="lazy" and decoding="async" for performance
 * 3. Supports responsive rendering
 */
export const OptimizedImage: React.FC<OptimizedImageProps> = ({
    src,
    webpSrc,
    alt,
    className,
    style,
    loading = 'lazy',
    decoding = 'async',
    containerProps,
    ...rest
}) => {
    return (
        <Box
            component="picture"
            sx={{ display: 'flex', width: '100%', height: '100%', ...containerProps?.sx }}
            {...containerProps}
        >
            {webpSrc && <source srcSet={webpSrc} type="image/webp" />}
            <img
                src={src}
                alt={alt}
                loading={loading}
                decoding={decoding}
                style={{ width: '100%', height: 'auto', ...style }}
                className={className}
                {...rest}
            />
        </Box>
    );
};
