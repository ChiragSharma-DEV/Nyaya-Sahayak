export enum Role {
  Lawyer = 'lawyer',
  Judge = 'judge',
  Admin = 'admin'
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  organization?: string;
  barCouncilId?: string;
  subscriptionTier?: 'free' | 'professional' | 'enterprise';
  documentsUploaded?: number;
  queriesExecuted?: number;
  draftsGenerated?: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: Role;
  organization?: string;
  barCouncilId?: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  code: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword?: string; // Optional if using external auth
  newPassword: string;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  organization?: string;
  barCouncilId?: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  requestId?: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string>;
}

export interface AuthPayload {
  user: User;
  tokens: AuthTokens;
}