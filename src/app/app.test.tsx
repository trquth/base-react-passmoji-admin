import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '@/test/render';
import { AppRoutes } from './router';
import { DEMO_ADMIN_PASSCODE, authStore, resetApi } from '@/lib/api';

beforeEach(() => { authStore.clear(); resetApi(); });

async function signInAsAdmin() {
  await userEvent.type(screen.getByLabelText('Passcode'), DEMO_ADMIN_PASSCODE);
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('admin-shell + passcode-login', () => {
  it('redirects unauthenticated visitors to /login and returns after sign-in', async () => {
    renderApp(<AppRoutes />, '/apps');
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    await signInAsAdmin();
    expect(await screen.findByRole('heading', { name: 'Supported apps' })).toBeInTheDocument();
  });

  it('keeps Sign in disabled while empty and toggles visibility', async () => {
    renderApp(<AppRoutes />, '/login');
    expect(screen.getByRole('button', { name: 'Sign in' })).toHaveAttribute('aria-disabled', 'true');
    const input = screen.getByLabelText('Passcode');
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show passcode' }));
    expect(input).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'Hide passcode' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('wrong passcode shows attempts left, clears the field and the alert on typing', async () => {
    renderApp(<AppRoutes />, '/login');
    await userEvent.type(screen.getByLabelText('Passcode'), 'nope');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/wrong or has expired\. 4 attempts left/);
    expect(screen.getByLabelText('Passcode')).toHaveValue('');
    await userEvent.type(screen.getByLabelText('Passcode'), 'x');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('pauses sign-in after too many failures and hides the form', async () => {
    renderApp(<AppRoutes />, '/login');
    for (let i = 0; i < 5; i++) {
      await userEvent.type(screen.getByLabelText('Passcode'), 'bad');
      await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
      await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    }
    expect(await screen.findByText('Sign-in is paused for a while')).toBeInTheDocument();
    expect(screen.queryByLabelText('Passcode')).toBeNull();
  });

  it('shows the sidebar with current page, version, and confirmed sign-out', async () => {
    authStore.set('test-token');
    renderApp(<AppRoutes />, '/security');
    const nav = await screen.findByRole('navigation', { name: 'Main' });
    expect(Array.from(nav.querySelectorAll('a')).map((a) => a.textContent)).toEqual(['Users', 'Apps', 'Security', 'Settings']);
    expect(screen.getByRole('link', { name: 'Security' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText(/Passmoji v/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(screen.getByRole('dialog', { name: 'Sign out of Passmoji Admin?' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Stay signed in' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByText('You’ve signed out.')).toBeInTheDocument();
  });
});
import { within } from '@testing-library/react';
