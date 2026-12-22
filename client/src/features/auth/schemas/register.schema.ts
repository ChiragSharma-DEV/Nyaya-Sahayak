import { z } from 'zod';

import { Role } from '@features/auth/types/auth.types';

export const registerSchema = z
    .object({
        firstName: z.string().trim().min(2, 'First name must be at least 2 characters long.'),
        lastName: z.string().trim().min(2, 'Last name must be at least 2 characters long.'),
        email: z.string().trim().email('Enter a valid email address.'),
        password: z
            .string()
            .min(8, 'Password must be at least 8 characters long.')
            .max(72, 'Password cannot exceed 72 characters.')
            .regex(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
                'Password must contain at least one uppercase, one lowercase, one number, and one special character.'
            ),
        confirmPassword: z.string(),
        role: z.nativeEnum(Role, {
            errorMap: () => ({ message: 'Please select a valid role.' })
        }),
        organization: z.string().optional(),
        barCouncilId: z.string().optional()
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords don't match.",
        path: ['confirmPassword']
    })
    .refine(
        (data) => {
            // Bar Council ID should be mandatory if role is Lawyer
            if (data.role === Role.Lawyer) {
                return !!data.barCouncilId && data.barCouncilId.trim().length > 0;
            }
            return true;
        },
        {
            message: 'Bar Council ID is required for Lawyers.',
            path: ['barCouncilId']
        }
    );

export type RegisterFormValues = z.infer<typeof registerSchema>;
