import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Login from './Login.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import api from '../services/api.js';

vi.mock('../services/api.js', async () => {
  const actual = await vi.importActual('../services/api.js');
  return { ...actual, default: { post: vi.fn(), get: vi.fn() } };
});

const setup = () =>
  render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<div>Dashboard reached</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );

describe('Login page', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('shows the server error message on failed login', async () => {
    api.post.mockRejectedValue({ response: { data: { message: 'Invalid email or password' } } });
    setup();
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.com');
    await userEvent.type(screen.getByLabelText('Password'), 'WrongPass1');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });

  it('stores the token and navigates to the dashboard on success', async () => {
    api.post.mockResolvedValue({ data: { token: 'tok123', user: { name: 'A', email: 'a@b.com' } } });
    setup();
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.com');
    await userEvent.type(screen.getByLabelText('Password'), 'Passw0rdOK');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));
    await waitFor(() => expect(screen.getByText('Dashboard reached')).toBeInTheDocument());
    expect(localStorage.getItem('rootcause_token')).toBe('tok123');
  });
});
