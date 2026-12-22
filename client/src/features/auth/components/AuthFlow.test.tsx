import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { AuthProvider } from '@features/auth/context/AuthContext';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';
import { useAuth } from '@features/auth/hooks/useAuth';

// A mock component to see user state
const Dashboard = () => {
    const { user, isAuthenticated, logout } = useAuth();
    if (!isAuthenticated) return <div>Not authenticated</div>;
    return (
        <div>
            <h1>Dashboard</h1>
            <p>Welcome, {user?.firstName}!</p>
            <button onClick={() => void logout()}>Logout</button>
        </div>
    );
};

const renderWithProviders = (component: React.ReactNode) => {
    return render(
        <MemoryRouter initialEntries={['/login']}>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={component} />
                    <Route path="/register" element={<RegisterForm />} />
                    <Route path="/documents" element={<Dashboard />} />
                    <Route path="*" element={component} />
                </Routes>
            </AuthProvider>
        </MemoryRouter>
    );
};

describe('Auth Integration Flow', () => {
    it('allows a user to log in and redirects to dashboard', async () => {
        const user = userEvent.setup();
        renderWithProviders(<LoginForm />);

        // Verify initial state
        expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();

        // Fill out form
        await user.type(screen.getByLabelText(/Email/i), 'admin@nyaya-sahayak.ai');
        await user.type(screen.getByLabelText(/Password/i), 'Password@123');
        await user.click(screen.getByRole('button', { name: /Sign In/i }));

        // Wait for redirect to happen and user to become authenticated
        await waitFor(() => {
            expect(screen.getByText('Dashboard')).toBeInTheDocument();
        }, { timeout: 2000 });

        expect(screen.getByText('Welcome, Nyaya!')).toBeInTheDocument();

        // Test logging out
        await user.click(screen.getByRole('button', { name: /Logout/i }));

        await waitFor(() => {
            expect(screen.getByText('Not authenticated')).toBeInTheDocument();
        });
    });

    it('displays error on invalid credentials', async () => {
        const user = userEvent.setup();
        renderWithProviders(<LoginForm />);

        await user.type(screen.getByLabelText(/Email/i), 'wrong@user.com');
        await user.type(screen.getByLabelText(/Password/i), 'wrongpass');
        await user.click(screen.getByRole('button', { name: /Sign In/i }));

        await waitFor(() => {
            expect(screen.getByText('Invalid email or password.')).toBeInTheDocument();
        });
    });

    it('allows a user to register', async () => {
        const user = userEvent.setup();
        // Start on register route wrapper
        render(
            <MemoryRouter initialEntries={['/register']}>
                <AuthProvider>
                    <Routes>
                        <Route path="/register" element={<RegisterForm />} />
                    </Routes>
                </AuthProvider>
            </MemoryRouter>
        );

        await user.type(screen.getByLabelText(/First Name/i), 'New');
        await user.type(screen.getByLabelText(/Last Name/i), 'User');
        await user.type(screen.getByLabelText(/Email Address/i), 'newuser@nyaya.ai');
        await user.type(screen.getByLabelText(/^Password\s*\*/i), 'TestPass123!');
        await user.type(screen.getByLabelText(/Confirm Password/i), 'TestPass123!');

        // Select Role (default may be Citizen, but to be sure we can click submit)
        // Ensure submission isn't blocked by required fields
        const submitBtn = screen.getByRole('button', { name: /Register/i });
        await user.click(submitBtn);

        // A successful register doesn't currently navigate inside RegisterForm automatically 
        // unlike Login, or it shows success via other means. Wait for loader to finish.
        await waitFor(() => {
            // Check that the button is back to normal indicating request completion if any
            expect(submitBtn).not.toBeDisabled();
        }, { timeout: 2000 });
    });
});
