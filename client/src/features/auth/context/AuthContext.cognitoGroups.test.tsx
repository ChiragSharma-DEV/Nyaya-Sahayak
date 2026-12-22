import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, beforeEach, vi } from 'vitest';

import { AuthProvider, useAuthContext } from '@features/auth/context/AuthContext';
import { cognitoClient } from '@features/auth/services/cognitoClient';
import { Role } from '@features/auth/types/auth.types';
import { tokenStorage } from '@features/auth/services/tokenStorage';

import type { PropsWithChildren } from 'react';

// Mock the cognitoClient and related services
vi.mock('@features/auth/services/cognitoClient');
vi.mock('@features/auth/services/tokenStorage');
vi.mock('@features/auth/services/authService');

describe('AuthContext - Cognito Groups Role Mapping (Bug Condition + Preservation)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock tokenStorage
    vi.mocked(tokenStorage).getTokens = vi.fn(() => null);
    vi.mocked(tokenStorage).clear = vi.fn();
    vi.mocked(tokenStorage).getMode = vi.fn(() => null);
    vi.mocked(tokenStorage).setTokens = vi.fn();
  });

  describe('Property 1: Bug Condition - Cognito Groups Default to Lawyer Role (BEFORE FIX)', () => {
    it('Counterexample 1: Admin group should NOT default to Lawyer role', async () => {
      // Mock Cognito enabled and returning a user with Admin group
      vi.mocked(cognitoClient).isEnabled = vi.fn(() => true);
      vi.mocked(cognitoClient).getTokens = vi.fn(() =>
        Promise.resolve({
          idToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwiZW1haWwiOiJhZG1pbkBleGFtcGxlLmNvbSIsImdpdmVuX25hbWUiOiJBZG1pbiIsImZhbWlseV9uYW1lIjoiVXNlciIsImNvZ25pdG86Z3JvdXBzIjpbIkFkbWluIl19.signature',
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
          tokenType: 'Bearer' as const,
          expiresAt: new Date(Date.now() + 3600000).toISOString()
        })
      );

      const wrapper = ({ children }: PropsWithChildren) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuthContext(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // EXPECTED (after fix): Admin user should have Role.Admin
      // CURRENT (unfixed): Admin user incorrectly gets Role.Lawyer
      // This test SHOULD FAIL on unfixed code, proving the bug exists
      expect(result.current.user?.role).toBe(Role.Admin);
    });

    it('Counterexample 2: Judge group should NOT default to Lawyer role', async () => {
      // Mock Cognito enabled and returning a user with Judge group
      vi.mocked(cognitoClient).isEnabled = vi.fn(() => true);
      vi.mocked(cognitoClient).getTokens = vi.fn(() =>
        Promise.resolve({
          idToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwiZW1haWwiOiJqdWRnZUBleGFtcGxlLmNvbSIsImdpdmVuX25hbWUiOiJKdWRnZSIsImZhbWlseV9uYW1lIjoiVXNlciIsImNvZ25pdG86Z3JvdXBzIjpbIkp1ZGdlIl19.signature',
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
          tokenType: 'Bearer' as const,
          expiresAt: new Date(Date.now() + 3600000).toISOString()
        })
      );

      const wrapper = ({ children }: PropsWithChildren) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuthContext(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // EXPECTED (after fix): Judge user should have Role.Judge
      // CURRENT (unfixed): Judge user incorrectly gets Role.Lawyer
      // This test SHOULD FAIL on unfixed code, proving the bug exists
      expect(result.current.user?.role).toBe(Role.Judge);
    });

    it('Lawyer group should map to Lawyer role', async () => {
      // Mock Cognito enabled and returning a user with Lawyer group
      vi.mocked(cognitoClient).isEnabled = vi.fn(() => true);
      vi.mocked(cognitoClient).getTokens = vi.fn(() =>
        Promise.resolve({
          idToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwiZW1haWwiOiJsYXd5ZXJAZXhhbXBsZS5jb20iLCJnaXZlbl9uYW1lIjoiTGF3eWVyIiwiZmFtaWx5X25hbWUiOiJVc2VyIiwiY29nbml0bzpncm91cHMiOlsiTGF3eWVyIl19.signature',
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
          tokenType: 'Bearer' as const,
          expiresAt: new Date(Date.now() + 3600000).toISOString()
        })
      );

      const wrapper = ({ children }: PropsWithChildren) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuthContext(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Lawyer user should have Role.Lawyer
      expect(result.current.user?.role).toBe(Role.Lawyer);
    });

    it('Empty groups should default to Lawyer role', async () => {
      // Mock Cognito enabled and returning a user with no groups
      vi.mocked(cognitoClient).isEnabled = vi.fn(() => true);
      vi.mocked(cognitoClient).getTokens = vi.fn(() =>
        Promise.resolve({
          idToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwiZW1haWwiOiJ1c2VyQGV4YW1wbGUuY29tIiwiZ2l2ZW5fbmFtZSI6IlVzZXIiLCJmYW1pbHlfbmFtZSI6IlVzZXIifQ.signature',
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
          tokenType: 'Bearer' as const,
          expiresAt: new Date(Date.now() + 3600000).toISOString()
        })
      );

      const wrapper = ({ children }: PropsWithChildren) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuthContext(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // User with no groups should default to Lawyer
      expect(result.current.user?.role).toBe(Role.Lawyer);
    });
  });

  describe('Property 2: Preservation - Case-Insensitive Group Matching', () => {
    it('admin group (lowercase) should map to Role.Admin', async () => {
      vi.mocked(cognitoClient).isEnabled = vi.fn(() => true);
      vi.mocked(cognitoClient).getTokens = vi.fn(() =>
        Promise.resolve({
          idToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwiZW1haWwiOiJhZG1pbkBleGFtcGxlLmNvbSIsImdpdmVuX25hbWUiOiJBZG1pbiIsImZhbWlseV9uYW1lIjoiVXNlciIsImNvZ25pdG86Z3JvdXBzIjpbImFkbWluIl19.signature',
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
          tokenType: 'Bearer' as const,
          expiresAt: new Date(Date.now() + 3600000).toISOString()
        })
      );

      const wrapper = ({ children }: PropsWithChildren) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuthContext(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Case-insensitive match: "admin" should map to Role.Admin
      expect(result.current.user?.role).toBe(Role.Admin);
    });

    it('should respect priority order (Admin > Judge > Lawyer)', async () => {
      vi.mocked(cognitoClient).isEnabled = vi.fn(() => true);
      vi.mocked(cognitoClient).getTokens = vi.fn(() =>
        Promise.resolve({
          idToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwiZW1haWwiOiJ1c2VyQGV4YW1wbGUuY29tIiwiZ2l2ZW5fbmFtZSI6IlVzZXIiLCJmYW1pbHlfbmFtZSI6IlVzZXIiLCJjb2duaXRvOmdyb3VwcyI6WyJMYXd5ZXIiLCJBZG1pbiIsIkp1ZGdlIl19.signature',
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
          tokenType: 'Bearer' as const,
          expiresAt: new Date(Date.now() + 3600000).toISOString()
        })
      );

      const wrapper = ({ children }: PropsWithChildren) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuthContext(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // When multiple groups present, Admin (highest priority) should be selected
      expect(result.current.user?.role).toBe(Role.Admin);
    });

    it('should map login correctly with Cognito groups', async () => {
      vi.mocked(cognitoClient).isEnabled = vi.fn(() => true);
      vi.mocked(cognitoClient).signIn = vi.fn(() =>
        Promise.resolve({
          idToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwiZW1haWwiOiJqdWRnZUBleGFtcGxlLmNvbSIsImdpdmVuX25hbWUiOiJKdWRnZSIsImZhbWlseV9uYW1lIjoiVXNlciIsImNvZ25pdG86Z3JvdXBzIjpbIkp1ZGdlIl19.signature',
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
          tokenType: 'Bearer' as const,
          expiresAt: new Date(Date.now() + 3600000).toISOString()
        })
      );

      const wrapper = ({ children }: PropsWithChildren) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuthContext(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Login should properly extract role from cognito:groups
      await result.current.login({
        email: 'judge@example.com',
        password: 'password123'
      });

      await waitFor(() => {
        expect(result.current.user?.role).toBe(Role.Judge);
      });
    });
  });
});
