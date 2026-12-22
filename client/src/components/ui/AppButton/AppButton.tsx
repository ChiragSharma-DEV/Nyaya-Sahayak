import React from 'react';
import Button, { ButtonProps } from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { SxProps, Theme } from '@mui/material/styles';

// ─── Variant mapping ────────────────────────────────────────────────────────
// We extend MUI's built-in variant with our custom "ghost" and "danger"

export type AppButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
export type AppButtonSize = 'small' | 'medium' | 'large';

interface AppButtonProps extends Omit<ButtonProps, 'variant' | 'color' | 'size'> {
    /** Visual style */
    appVariant?: AppButtonVariant;
    /** t-shirt sizing */
    appSize?: AppButtonSize;
    /** Show a loading spinner and disable interaction */
    loading?: boolean;
    /** Icon placed before the label */
    startIcon?: React.ReactNode;
    /** Icon placed after the label */
    endIcon?: React.ReactNode;
    /** Optional extra sx overrides */
    sx?: SxProps<Theme>;
}

const VARIANT_MAP: Record<AppButtonVariant, { variant: ButtonProps['variant']; color: ButtonProps['color'] }> = {
    primary: { variant: 'contained', color: 'primary' },
    secondary: { variant: 'outlined', color: 'primary' },
    danger: { variant: 'contained', color: 'error' },
    ghost: { variant: 'text', color: 'inherit' },
};

const SIZE_MAP: Record<AppButtonSize, ButtonProps['size']> = {
    small: 'small',
    medium: 'medium',
    large: 'large',
};

/**
 * AppButton – project-wide button with standardised variants & loading state.
 *
 * Usage:
 *   <AppButton appVariant="primary" loading>Save</AppButton>
 *   <AppButton appVariant="danger" startIcon={<DeleteIcon />} appSize="small">Delete</AppButton>
 *   <AppButton appVariant="ghost">Cancel</AppButton>
 */
export const AppButton: React.FC<AppButtonProps> = ({
    appVariant = 'primary',
    appSize = 'medium',
    loading = false,
    children,
    disabled,
    startIcon,
    endIcon,
    sx,
    ...rest
}) => {
    const { variant, color } = VARIANT_MAP[appVariant];
    const size = SIZE_MAP[appSize];

    const spinnerSize = appSize === 'small' ? 14 : appSize === 'large' ? 22 : 18;

    return (
        <Button
            variant={variant}
            color={color}
            size={size}
            disabled={disabled || loading}
            startIcon={
                loading
                    ? <CircularProgress size={spinnerSize} color="inherit" />
                    : startIcon
            }
            endIcon={!loading ? endIcon : undefined}
            sx={{
                // ghost gets a subtle bg on hover
                ...(appVariant === 'ghost' && {
                    '&:hover': { bgcolor: 'action.hover' },
                }),
                // Prevent text from collapsing during loading
                minWidth: loading ? 100 : undefined,
                transition: 'all 0.2s',
                ...sx,
            }}
            {...rest}
        >
            {children}
        </Button>
    );
};

export default AppButton;
