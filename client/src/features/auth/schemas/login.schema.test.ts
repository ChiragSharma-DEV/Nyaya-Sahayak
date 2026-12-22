import { describe, expect, it } from 'vitest';
import { loginSchema } from './login.schema';

describe('loginSchema', () => {
    it('validates a correct email and password', () => {
        const result = loginSchema.safeParse({
            email: 'user@example.com',
            password: 'StrongPassword123!',
        });
        expect(result.success).toBe(true);
    });

    it('rejects an invalid email', () => {
        const result = loginSchema.safeParse({
            email: 'not-an-email',
            password: 'StrongPassword123!',
        });
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.error.issues[0].message).toBe('Enter a valid email address.');
        }
    });

    it('rejects a short password', () => {
        const result = loginSchema.safeParse({
            email: 'user@example.com',
            password: 'short',
        });
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.error.issues[0].message).toBe('Password must be at least 8 characters long.');
        }
    });

    it('defaults rememberMe to false', () => {
        const result = loginSchema.safeParse({
            email: 'user@example.com',
            password: 'StrongPassword123!',
        });
        expect(result.success).toBe(true);
        if (result.success) {
            expect(result.data.rememberMe).toBe(false);
        }
    });
});
