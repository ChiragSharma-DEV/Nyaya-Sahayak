import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long.')
    .max(72, 'Password cannot exceed 72 characters.'),
  rememberMe: z.boolean().default(false)
});

export type LoginFormValues = z.infer<typeof loginSchema>;
