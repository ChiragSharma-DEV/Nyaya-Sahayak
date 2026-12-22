import { z } from 'zod';

export const changePasswordSchema = z
    .object({
        currentPassword: z.string().min(1, 'Current password is required.'),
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

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
