import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { LoginForm } from '@features/auth/components/LoginForm';

import { renderWithProviders } from '@test/test-utils';

describe('LoginForm', () => {
  it('validates required fields before submit', async () => {
    renderWithProviders(<LoginForm />, { route: '/auth/login' });

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/valid email address/i)).toBeInTheDocument();
      expect(screen.getByText(/at least 8 characters/i)).toBeInTheDocument();
    });
  });
});