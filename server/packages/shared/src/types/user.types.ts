export interface User {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  organization?: string;
  barCouncilId?: string;
  createdAt: string;
  lastLogin?: string;
}

export type UserRole = 'lawyer' | 'judge' | 'legal_aid' | 'admin';

export interface AuthToken {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  organization?: string;
  barCouncilId?: string;
}
