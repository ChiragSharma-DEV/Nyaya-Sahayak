import * as fc from 'fast-check';
import { NyayaError, handleError, createErrorResponse, ErrorCodes } from '@nyaya/shared';

describe('Error Handling Properties', () => {
  test('Property: All NyayaErrors produce valid error responses', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        fc.string({ minLength: 1 }),
        fc.integer({ min: 400, max: 599 }),
        (code, message, statusCode) => {
          const error = new NyayaError(code, message, statusCode);
          const response = handleError(error);
          
          expect(response.error.code).toBe(code);
          expect(response.error.message).toBe(message);
          expect(response.statusCode).toBe(statusCode);
          expect(response.error.timestamp).toBeDefined();
        }
      )
    );
  });

  test('Property: Error responses have consistent structure', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        fc.string({ minLength: 1 }),
        fc.integer({ min: 400, max: 599 }),
        (code, message, statusCode) => {
          const response = createErrorResponse(code, message, statusCode);
          
          expect(response).toHaveProperty('error');
          expect(response).toHaveProperty('statusCode');
          expect(response.error).toHaveProperty('code');
          expect(response.error).toHaveProperty('message');
          expect(response.error).toHaveProperty('timestamp');
        }
      )
    );
  });

  test('Property: Status codes are in valid range', () => {
    fc.assert(
      fc.property(
        fc.string(),
        fc.string(),
        fc.integer({ min: 400, max: 599 }),
        (code, message, statusCode) => {
          const response = createErrorResponse(code, message, statusCode);
          expect(response.statusCode).toBeGreaterThanOrEqual(400);
          expect(response.statusCode).toBeLessThan(600);
        }
      )
    );
  });

  test('Property: Generic errors are handled safely', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1 }), (message) => {
        const error = new Error(message);
        const response = handleError(error);
        
        expect(response.statusCode).toBe(500);
        expect(response.error.code).toBe('INTERNAL_ERROR');
      })
    );
  });

  test('Property: Error codes are consistent', () => {
    const codes = Object.values(ErrorCodes);
    codes.forEach(code => {
      expect(typeof code).toBe('string');
      expect(code.length).toBeGreaterThan(0);
    });
  });
});
