import * as fc from 'fast-check';
import { validateFileType, validateFileSize, sanitizeInput, validateEmail } from '@nyaya/shared';
import { fileNameArb, emailArb } from '../generators/arbitraries';

describe('Validation Properties', () => {
  test('Property: Valid file types are accepted', () => {
    fc.assert(
      fc.property(fileNameArb, (fileName) => {
        expect(validateFileType(fileName)).toBe(true);
      })
    );
  });

  test('Property: Invalid file types are rejected', () => {
    fc.assert(
      fc.property(fc.string().filter(s => !s.match(/\.(pdf|jpg|jpeg|png|docx)$/i)), (fileName) => {
        expect(validateFileType(fileName)).toBe(false);
      })
    );
  });

  test('Property: File size within limit is valid', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 100 * 1024 * 1024 }), (size) => {
        expect(validateFileSize(size)).toBe(true);
      })
    );
  });

  test('Property: File size exceeding limit is invalid', () => {
    fc.assert(
      fc.property(fc.integer({ min: 100 * 1024 * 1024 + 1, max: 200 * 1024 * 1024 }), (size) => {
        expect(validateFileSize(size)).toBe(false);
      })
    );
  });

  test('Property: Sanitized input has no dangerous characters', () => {
    fc.assert(
      fc.property(fc.string(), (input) => {
        const sanitized = sanitizeInput(input);
        expect(sanitized).not.toContain('<');
        expect(sanitized).not.toContain('>');
        expect(sanitized.toLowerCase()).not.toContain('javascript:');
      })
    );
  });

  test('Property: Valid emails are accepted', () => {
    fc.assert(
      fc.property(emailArb, (email) => {
        expect(validateEmail(email)).toBe(true);
      })
    );
  });

  test('Property: Sanitization is idempotent', () => {
    fc.assert(
      fc.property(fc.string(), (input) => {
        const sanitized1 = sanitizeInput(input);
        const sanitized2 = sanitizeInput(sanitized1);
        expect(sanitized1).toBe(sanitized2);
      })
    );
  });
});
