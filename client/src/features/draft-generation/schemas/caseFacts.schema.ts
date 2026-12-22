import { z } from 'zod';

export const caseFactsSchema = z.object({
    petitionerName: z.string().min(2, { message: 'Petitioner name is required (min 2 characters)' }),
    respondentName: z.string().min(2, { message: 'Respondent name is required (min 2 characters)' }),
    caseNumber: z.string().min(1, { message: 'Case number is required' }),
    courtName: z.string().min(2, { message: 'Court name is required' }),
    factsDescription: z.string().min(20, { message: 'Facts description must be at least 20 characters long' }),
    reliefSought: z.string().min(10, { message: 'Relief sought must be at least 10 characters long' })
});

export type CaseFactsFormValues = z.infer<typeof caseFactsSchema>;
