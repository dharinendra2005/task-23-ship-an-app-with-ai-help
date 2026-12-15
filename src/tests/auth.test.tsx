import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { ToastProvider } from '../hooks/useToast';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';

const mockSignIn = vi.fn();
const mockSignUp = vi.fn();
const mockSignOut = vi.fn();

let mockAuthState = {
  user: null as { id: string; email: string } | null,
  session: null,
  loading: false,
  isConfigured: true,
  signIn: mockSignIn,
  signUp: mockSignUp,
  signOut: mockSignOut,
};

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => mockAuthState,
}));

function renderWithProviders(initialEntry: string) {
  return render(
    <ToastProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <div>Protected Dashboard Content</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </ToastProvider>,
  );
}

describe('Authentication UI & Route Protection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState = {
      user: null,
      session: null,
      loading: false,
      isConfigured: true,
      signIn: mockSignIn,
      signUp: mockSignUp,
      signOut: mockSignOut,
    };
  });

  it('redirects unauthenticated users from /dashboard to /login', () => {
    renderWithProviders('/dashboard');
    expect(screen.getByText(/sign in to your account/i)).toBeInTheDocument();
    expect(
      screen.queryByText('Protected Dashboard Content'),
    ).not.toBeInTheDocument();
  });

  it('validates login inputs and displays errors before calling signIn', async () => {
    const user = userEvent.setup();
    renderWithProviders('/login');

    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(screen.getByText('Email address is required.')).toBeInTheDocument();
    expect(screen.getByText('Password is required.')).toBeInTheDocument();
    expect(mockSignIn).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/email address/i), 'bad-email');
    await user.type(screen.getByLabelText(/^password$/i), 'secret123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(
      screen.getByText('Please enter a valid email address.'),
    ).toBeInTheDocument();
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it('shows server error message when login fails', async () => {
    const user = userEvent.setup();
    mockSignIn.mockResolvedValueOnce({ error: 'Invalid login credentials' });
    renderWithProviders('/login');

    await user.type(
      screen.getByLabelText(/email address/i),
      'alex@example.com',
    );
    await user.type(screen.getByLabelText(/^password$/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Invalid login credentials',
      );
    });
  });

  it('validates registration form password length and confirmation match', async () => {
    const user = userEvent.setup();
    renderWithProviders('/register');

    await user.type(screen.getByLabelText(/full name/i), 'Alex Morgan');
    await user.type(
      screen.getByLabelText(/email address/i),
      'alex@example.com',
    );
    await user.type(screen.getByLabelText(/^password$/i), '123');
    await user.type(screen.getByLabelText(/confirm password/i), '456');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(
      screen.getByText('Password must be at least 6 characters long.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();
    expect(mockSignUp).not.toHaveBeenCalled();
  });

  it('displays email confirmation message after successful signUp requiring verification', async () => {
    const user = userEvent.setup();
    mockSignUp.mockResolvedValueOnce({
      error: null,
      requiresEmailConfirmation: true,
    });
    renderWithProviders('/register');

    await user.type(screen.getByLabelText(/full name/i), 'Alex Morgan');
    await user.type(
      screen.getByLabelText(/email address/i),
      'alex@example.com',
    );
    await user.type(screen.getByLabelText(/^password$/i), 'StrongPass123');
    await user.type(
      screen.getByLabelText(/confirm password/i),
      'StrongPass123',
    );
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText(/check your email/i)).toBeInTheDocument();
    });
  });
});
