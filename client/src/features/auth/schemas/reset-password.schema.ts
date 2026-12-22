import { z } from 'zod';

export const resetPasswordSchema = z
    .object({
        email: z.string().trim().email('Enter a valid email address.'),
        code: z.string().trim().min(6, 'Verification code must be at least 6 characters.'),
        newPassword: z
            .string()
            .min(8, 'Password must be at least 8 characters long.')
            .max(72, 'Password cannot exceed 72 characters.')
            .regex(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
                'Password must contain at least one uppercase, one lowercase, one number, and one special character.'
            ),
        confirmPassword: z.string()
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords don't match.",
        path: ['confirmPassword']
    });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
