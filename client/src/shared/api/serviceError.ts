import axios from 'axios';

import { ApiClientError } from '@shared/api/types';

interface ServiceErrorConfig {
  code: string;
  message: string;
  status: number;
  details?: Record<string, string>;
}

export class ServiceError extends Error {
  public readonly code: string;

  public readonly status: number;

  public readonly details?: Record<string, string>;

  constructor(config: ServiceErrorConfig) {
    super(config.message);
    this.name = 'ServiceError';
    this.code = config.code;
    this.status = config.status;
    this.details = config.details;
  }
}

export const mapUnknownErrorToServiceError = (
  error: unknown,
  fallbackCode: string,
  fallbackMessage: string
): ServiceError => {
  if (error instanceof ServiceError) {
    return error;
  }

  if (error instanceof ApiClientError) {
    return new ServiceError({
      code: error.code,
      message: error.message,
      status: error.status,
      details: error.details
    });
  }

  if (axios.isAxiosError<{ code?: string; message?: string; details?: Record<string, string> }>(error)) {
    const responseBody = error.response?.data;

    return new ServiceError({
      code: responseBody?.code ?? fallbackCode,
      message: responseBody?.message ?? fallbackMessage,
      status: error.response?.status ?? 0,
      details: responseBody?.details
    });
  }

  if (error instanceof Error) {
    return new ServiceError({
      code: fallbackCode,
      message: error.message,
      status: 0
    });
  }

  return new ServiceError({
    code: fallbackCode,
    message: fallbackMessage,
    status: 0
  });
};