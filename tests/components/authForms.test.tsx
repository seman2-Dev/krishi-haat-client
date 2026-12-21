import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// ---- MOCKED: BetterAuth client, router, toasts. These tests prove form behaviour only, NOT real server integration. ----
const signIn = vi.fn(); const signUp = vi.fn(); const social = vi.fn(); const replace = vi.fn();
const toastOk = vi.fn(); const toastErr = vi.fn();
let search = '';
vi.mock('@/lib/auth/authClient', () => ({ authClient: { signIn: { email: (...a: unknown[]) => signIn(...a), social: (...a: unknown[]) => social(...a) }, signUp: { email: (...a: unknown[]) => signUp(...a) } } }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }), useSearchParams: () => new URLSearchParams(search), usePathname: () => '/login' }));
vi.mock('sonner', () => ({ toast: { success: (...a: unknown[]) => toastOk(...a), error: (...a: unknown[]) => toastErr(...a) } }));

import { LoginForm, loginErrorMessage } from '@/components/auth/LoginForm';
import { RegisterForm, registerErrorMessage } from '@/components/auth/RegisterForm';
import { makeUser, renderWithAuth } from './helpers';

beforeEach(() => { [signIn, signUp, social, replace, toastOk, toastErr].forEach((m) => m.mockReset()); search = ''; });

describe('LoginForm', () => {
  it('shows validation messages and does not call the server for empty input', async () => {
    renderWithAuth(<LoginForm />, { status: 'anonymous' });
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(signIn).not.toHaveBeenCalled();
  });
  it('submits normalised credentials and toasts success', async () => {
    signIn.mockResolvedValue({ data: {}, error: null });
    renderWithAuth(<LoginForm />, { status: 'anonymous' });
    await userEvent.type(screen.getByLabelText('Email'), ' Rahim@Example.com ');
    await userEvent.type(screen.getByLabelText('Password'), 'Passw0rd');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    await waitFor(() => expect(signIn).toHaveBeenCalledWith({ email: 'rahim@example.com', password: 'Passw0rd' }));
    expect(toastOk).toHaveBeenCalled();
  });
  it('wrong credentials -> generic message, no leak of which field was wrong', async () => {
    signIn.mockResolvedValue({ data: null, error: { status: 401, message: 'Invalid email or password' } });
    renderWithAuth(<LoginForm />, { status: 'anonymous' });
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.co');
    await userEvent.type(screen.getByLabelText('Password'), 'x');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    await waitFor(() => expect(toastErr).toHaveBeenCalledWith('Incorrect email or password.'));
  });
  it('network failure -> friendly toast', async () => {
    signIn.mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithAuth(<LoginForm />, { status: 'anonymous' });
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.co');
    await userEvent.type(screen.getByLabelText('Password'), 'x');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    await waitFor(() => expect(toastErr).toHaveBeenCalledWith(expect.stringMatching(/check your connection/i)));
  });
  it('prevents duplicate submission while a request is in flight', async () => {
    let resolve!: (v: unknown) => void;
    signIn.mockReturnValue(new Promise((r) => { resolve = r; }));
    renderWithAuth(<LoginForm />, { status: 'anonymous' });
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.co');
    await userEvent.type(screen.getByLabelText('Password'), 'x');
    const btn = screen.getByRole('button', { name: 'Log in' });
    await userEvent.click(btn);
    await waitFor(() => expect(btn).toBeDisabled());
    await userEvent.click(btn); await userEvent.keyboard('{Enter}');
    expect(signIn).toHaveBeenCalledTimes(1);
    resolve({ data: {}, error: null });
  });
  it('an already-authenticated user is redirected to their own dashboard', () => {
    renderWithAuth(<LoginForm />, { status: 'authenticated', user: makeUser({ role: 'operator' }) });
    expect(replace).toHaveBeenCalledWith('/dashboard/operator');
  });
  it('honours a SAFE next parameter and ignores an unsafe one', () => {
    search = 'next=%2Fbatches%2Fabc';
    const a = renderWithAuth(<LoginForm />, { status: 'authenticated', user: makeUser() });
    expect(replace).toHaveBeenLastCalledWith('/batches/abc');
    a.unmount(); search = 'next=https%3A%2F%2Fevil.example';
    renderWithAuth(<LoginForm />, { status: 'authenticated', user: makeUser() });
    expect(replace).toHaveBeenLastCalledWith('/dashboard/user');
  });
  it('maps statuses to messages', () => {
    expect(loginErrorMessage(429)).toMatch(/too many/i); expect(loginErrorMessage(500)).toMatch(/our side/i); expect(loginErrorMessage()).toMatch(/connection/i);
  });
});

describe('RegisterForm', () => {
  const fill = async (over: { role?: 'operator'; skipFarm?: boolean } = {}) => {
    if (over.role) await userEvent.click(screen.getByLabelText('I am a farmer'));
    await userEvent.type(screen.getByLabelText('Full name'), 'Rahim Uddin');
    await userEvent.type(screen.getByLabelText('Email'), 'rahim@example.com');
    await userEvent.type(screen.getByLabelText('Mobile number'), '01712345678');
    await userEvent.selectOptions(screen.getByLabelText('District'), 'Dhaka');
    if (over.role && !over.skipFarm) await userEvent.type(screen.getByLabelText('Farm name'), 'Green Farm');
    await userEvent.type(screen.getByLabelText('Password'), 'Passw0rd');
    await userEvent.type(screen.getByLabelText('Confirm password'), 'Passw0rd');
  };
  it('validates every required field with messages', async () => {
    renderWithAuth(<RegisterForm />, { status: 'anonymous' });
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    for (const m of [/at least 2 characters/i, 'Email is required', 'Mobile number is required', 'Select your district', /at least 6 characters/i, 'Confirm your password']) expect((await screen.findAllByText(m)).length).toBeGreaterThan(0);
    expect(signUp).not.toHaveBeenCalled();
  });
  it('shows password-rule and mismatch errors', async () => {
    renderWithAuth(<RegisterForm />, { status: 'anonymous' });
    await userEvent.type(screen.getByLabelText('Password'), 'alllowercase');
    await userEvent.type(screen.getByLabelText('Confirm password'), 'other');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Password must contain an uppercase letter')).toBeInTheDocument();
    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
  });
  it('farm name field appears for farmers only and is required', async () => {
    renderWithAuth(<RegisterForm />, { status: 'anonymous' });
    expect(screen.queryByLabelText('Farm name')).toBeNull();
    await fill({ role: 'operator', skipFarm: true });
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText(/farm name is required/i)).toBeInTheDocument();
    expect(signUp).not.toHaveBeenCalled();
  });
  it('sends exactly the contracted body for a buyer (no isVerified, no confirmPassword)', async () => {
    signUp.mockResolvedValue({ data: {}, error: null });
    renderWithAuth(<RegisterForm />, { status: 'anonymous' });
    await fill();
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    await waitFor(() => expect(signUp).toHaveBeenCalledWith({ name: 'Rahim Uddin', email: 'rahim@example.com', password: 'Passw0rd', phone: '01712345678', district: 'Dhaka', role: 'user' }));
    expect(toastOk).toHaveBeenCalled();
  });
  it('sends role operator + farmName for a farmer', async () => {
    signUp.mockResolvedValue({ data: {}, error: null });
    renderWithAuth(<RegisterForm />, { status: 'anonymous' });
    await fill({ role: 'operator' });
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    await waitFor(() => expect(signUp).toHaveBeenCalledWith(expect.objectContaining({ role: 'operator', farmName: 'Green Farm' })));
  });
  it('duplicate email -> friendly message', async () => {
    signUp.mockResolvedValue({ data: null, error: { status: 422, code: 'USER_ALREADY_EXISTS', message: 'User already exists' } });
    renderWithAuth(<RegisterForm />, { status: 'anonymous' });
    await fill();
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    await waitFor(() => expect(toastErr).toHaveBeenCalledWith(expect.stringMatching(/already exists/i)));
  });
  it('maps server errors', () => {
    expect(registerErrorMessage({ status: 400, message: 'password: Password must contain a lowercase letter' })).toMatch(/lowercase/);
    expect(registerErrorMessage({ status: 400, message: 'x'.repeat(500) })).toMatch(/check the form/i);
    expect(registerErrorMessage({ status: 429 })).toMatch(/too many/i);
    expect(registerErrorMessage({ status: 503 })).toMatch(/our side/i);
  });
  it('blocks duplicate submission', async () => {
    let resolve!: (v: unknown) => void;
    signUp.mockReturnValue(new Promise((r) => { resolve = r; }));
    renderWithAuth(<RegisterForm />, { status: 'anonymous' });
    await fill();
    const btn = screen.getByRole('button', { name: 'Create account' });
    await userEvent.click(btn);
    await waitFor(() => expect(btn).toBeDisabled());
    await userEvent.click(btn);
    expect(signUp).toHaveBeenCalledTimes(1);
    resolve({ data: {}, error: null });
  });
});

describe('Google button (UNVERIFIED end to end)', () => {
  it('starts the BetterAuth social flow with a same-origin callback', async () => {
    social.mockResolvedValue({ data: {}, error: null });
    renderWithAuth(<LoginForm />, { status: 'anonymous' });
    await userEvent.click(screen.getByRole('button', { name: /continue with google/i }));
    await waitFor(() => expect(social).toHaveBeenCalledWith({ provider: 'google', callbackURL: `${window.location.origin}/dashboard` }));
  });
  it('failure -> clear toast, button re-enabled', async () => {
    social.mockResolvedValue({ data: null, error: { message: 'provider not found' } });
    renderWithAuth(<LoginForm />, { status: 'anonymous' });
    const b = screen.getByRole('button', { name: /continue with google/i });
    await userEvent.click(b);
    await waitFor(() => expect(toastErr).toHaveBeenCalledWith(expect.stringMatching(/not available/i)));
    expect(b).not.toBeDisabled();
  });
});
void render;
