export class NyayaError extends Error {
  constructor(
    public code: string,
    public message: string,
    public statusCode: number,
    public details?: any
  ) {
    super(message);
    this.name = 'NyayaError';
  }
}

export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    timestamp: string;
    details?: any;
  };
  statusCode: number;
}

export function handleError(error: Error | NyayaError): ErrorResponse {
  if (error instanceof NyayaError) {
    return createErrorResponse(error.code, error.message, error.statusCode, error.details);
  }

  console.error('Unhandled error:', error);
  return createErrorResponse('INTERNAL_ERROR', 'An unexpected error occurred', 500);
}

export function createErrorResponse(
  code: string,
  message: string,
  statusCode: number,
  details?: any
): ErrorResponse {
  return {
    error: {
      code,
      message,
      timestamp: new Date().toISOString(),
      ...(details && { details }),
    },
    statusCode,
  };
}

export const ErrorCodes = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
} as const;
