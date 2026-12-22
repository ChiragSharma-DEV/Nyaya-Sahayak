export interface ApiResponse<TData> {
  data: TData;
  message?: string;
  requestId?: string;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: Record<string, string>;
}

export class ApiClientError extends Error {
  public readonly status: number;

  public readonly code: string;

  public readonly details: Record<string, string> | undefined;

  constructor(params: {
    code: string;
    message: string;
    status: number;
    details?: Record<string, string>;
  }) {
    super(params.message);
    this.name = 'ApiClientError';
    this.code = params.code;
    this.status = params.status;
    this.details = params.details;
  }
}