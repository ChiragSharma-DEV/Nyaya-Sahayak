import React from 'react';
import Skeleton, { SkeletonProps } from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';

export interface AppSkeletonProps extends SkeletonProps {
    count?: number;
    spacing?: number;
    type?: 'text' | 'rectangular' | 'rounded' | 'circular' | 'card' | 'list';
}

export const AppSkeleton: React.FC<AppSkeletonProps> = ({
    count = 1,
    spacing = 1,
    type = 'text',
    ...rest
}) => {

    // Custom compound skeleton: "card"
    if (type === 'card') {
        return (
            <Stack spacing={2} sx={{ width: rest.width || '100%' }}>
                <Skeleton variant="rectangular" height={140} {...rest} />
                <Skeleton variant="text" sx={{ fontSize: '1.5rem' }} width="60%" />
                <Skeleton variant="text" />
                <Skeleton variant="text" width="80%" />
            </Stack>
        );
    }

    // Custom compound skeleton: "list"
    if (type === 'list') {
        return (
            <Stack spacing={3} sx={{ width: rest.width || '100%' }}>
                {Array.from({ length: count }).map((_, i) => (
                    <Stack key={i} direction="row" spacing={2} alignItems="center">
                        <Skeleton variant="circular" width={40} height={40} />
                        <Stack spacing={0.5} sx={{ flex: 1 }}>
                            <Skeleton variant="text" width="40%" />
                            <Skeleton variant="text" width="70%" />
                        </Stack>
                    </Stack>
                ))}
            </Stack>
        );
    }

    // Fallback to basic standard skeletons but allowing multiple (count)
    const isSingle = count === 1;
    const skeletonType = type === 'text' || type === 'rectangular' || type === 'rounded' || type === 'circular' ? type : 'text';

    const skeleton = <Skeleton variant={skeletonType} {...rest} />;

    if (isSingle) return skeleton;

    return (
        <Stack spacing={spacing}>
            {Array.from({ length: count }).map((_, i) => (
                <React.Fragment key={i}>{skeleton}</React.Fragment>
            ))}
        </Stack>
    );
};
