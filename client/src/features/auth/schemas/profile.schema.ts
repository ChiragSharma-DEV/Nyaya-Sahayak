import { z } from 'zod';

export const profileSchema = z.object({
    firstName: z.string().trim().min(2, 'First name must be at least 2 characters long.'),
    lastName: z.string().trim().min(2, 'Last name must be at least 2 characters long.'),
    organization: z.string().optional(),
    barCouncilId: z.string().optional()
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
