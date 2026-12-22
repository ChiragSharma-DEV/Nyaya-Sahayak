import { describe, expect, it } from 'vitest';
import { registerSchema } from './register.schema';
import { Role } from '@features/auth/types/auth.types';

describe('registerSchema', () => {
    const validData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'StrongPassword123!',
        confirmPassword: 'StrongPassword123!',
        role: Role.Admin,
    };

    it('validates a correct registration payload for Admin', () => {
        const result = registerSchema.safeParse(validData);
        expect(result.success).toBe(true);
    });

    it('rejects when passwords do not match', () => {
        const result = registerSchema.safeParse({
            ...validData,
            confirmPassword: 'DifferentPassword123!',
        });
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.error.issues[0].message).toBe("Passwords don't match.");
            expect(result.error.issues[0].path).toContain('confirmPassword');
        }
    });

    it('requires Bar Council ID for Lawyers', () => {
        const result = registerSchema.safeParse({
            ...validData,
            role: Role.Lawyer,
        });
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.error.issues[0].message).toBe('Bar Council ID is required for Lawyers.');
            expect(result.error.issues[0].path).toContain('barCouncilId');
        }
    });

    it('accepts Bar Council ID for Lawyers', () => {
        const result = registerSchema.safeParse({
            ...validData,
            role: Role.Lawyer,
            barCouncilId: 'BC/123/2023',
        });
        expect(result.success).toBe(true);
    });

    it('rejects weak passwords missing a special character', () => {
        const result = registerSchema.safeParse({
            ...validData,
            password: 'WeakPassword123',
            confirmPassword: 'WeakPassword123',
        });
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.error.issues[0].message).toContain('Password must contain at least one uppercase');
        }
    });

    it('rejects empty first name or last name', () => {
        const result = registerSchema.safeParse({
            ...validData,
            firstName: ' ',
            lastName: ' ',
        });

        expect(result.success).toBe(false);
        if (!result.success) {
            // Because of the 'min(2)' after 'trim()', it should catch this
            const errPaths = result.error.issues.map(i => i.path[0]);
            expect(errPaths).toContain('firstName');
            expect(errPaths).toContain('lastName');
        }
    });
});
