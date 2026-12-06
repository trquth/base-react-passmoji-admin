import { screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '@/test/render';
import { AppRoutes } from '@/app/router';
import { authStore, resetApi } from '@/lib/api';

beforeEach(() => { authStore.set('test-token'); resetApi(); });
afterEach(() => authStore.clear());
const dialog = () => screen.getByRole('dialog');
const click = (el: HTMLElement) => userEvent.click(el);
const rowOf = async (text: string) => (await screen.findByText(text)).closest('tr') as HTMLElement;

describe('user-tokens', () => {
  it('lists users with status badges and filters with counts', async () => {
    renderApp(<AppRoutes />, '/users');
    const linh = await rowOf('Linh Tran');
    expect(within(linh).getByText('Active token')).toBeInTheDocument();
    expect(within(await rowOf('Minh Nguyen')).getByText('No token')).toBeInTheDocument();
    expect(within(await rowOf('Hoa Le')).getByText('Revoked')).toBeInTheDocument();
    await click(screen.getByRole('button', { name: /^Revoked/ }));
    expect(screen.queryByText('Linh Tran')).toBeNull();
    expect(screen.getByText('Hoa Le')).toBeInTheDocument();
  });

  it('search with no match shows empty state and Clear search', async () => {
    renderApp(<AppRoutes />, '/users');
    await screen.findByText('Linh Tran');
    await userEvent.type(screen.getByLabelText('Search users'), 'Thanh Bui');
    expect(screen.getByText('No users match')).toBeInTheDocument();
    await click(screen.getByRole('button', { name: 'Clear search' }));
    expect(await screen.findByText('Linh Tran')).toBeInTheDocument();
  });

  it('add user: invalid email stays open, valid creates and shows one-time token', async () => {
    renderApp(<AppRoutes />, '/users');
    await screen.findByText('Linh Tran');
    await click(screen.getByRole('button', { name: 'Add user' }));
    await userEvent.type(screen.getByLabelText('Full name'), 'Bao Ngo');
    await userEvent.type(screen.getByLabelText('Email'), 'bao.ngo@example');
    await click(within(dialog()).getByRole('button', { name: 'Add user' }));
    expect(within(dialog()).getByRole('alert')).toHaveTextContent('Enter a valid email address.');
    await userEvent.type(screen.getByLabelText('Email'), '.com');
    await click(within(dialog()).getByRole('button', { name: 'Add user' }));
    const tok = await screen.findByRole('dialog', { name: 'Token for Bao Ngo' });
    expect(within(tok).getByRole('group', { name: '20 emojis' }).children).toHaveLength(20);
    await click(within(tok).getByRole('button', { name: 'Done' }));
    expect(within(await rowOf('Bao Ngo')).getByText('Active token')).toBeInTheDocument();
  });

  it('replacing an active token says the old one stops working; revoke confirms and toasts', async () => {
    renderApp(<AppRoutes />, '/users');
    await click(within(await rowOf('Linh Tran')).getByRole('button', { name: 'New token' }));
    const tok = await screen.findByRole('dialog', { name: 'Token for Linh Tran' });
    expect(within(tok).getByText('The previous token for this user no longer works.')).toBeInTheDocument();
    await click(within(tok).getByRole('button', { name: 'Done' }));
    await click(within(await rowOf('Linh Tran')).getByRole('button', { name: 'Revoke' }));
    await click(within(dialog()).getByRole('button', { name: 'Revoke token' }));
    expect(await screen.findByText('Token for Linh Tran revoked.')).toBeInTheDocument();
    expect(within(await rowOf('Linh Tran')).getByText('Revoked')).toBeInTheDocument();
  });
});

describe('client-apps', () => {
  it('rejects http redirects, accepts custom schemes, shows secret once', async () => {
    renderApp(<AppRoutes />, '/apps');
    await screen.findByText(/3 apps · sign-in on for 3, off for 0/);
    await click(screen.getAllByRole('button', { name: 'Add app' })[0]);
    await userEvent.type(screen.getByLabelText('App name'), 'Flashcards');
    await userEvent.type(screen.getByLabelText('Redirect address'), 'http://flashcards.local/callback');
    await click(within(dialog()).getByRole('button', { name: 'Add app' }));
    expect(await within(dialog()).findByRole('alert')).toHaveTextContent('Plain http:// is not allowed.');
    await userEvent.clear(screen.getByLabelText('Redirect address'));
    await userEvent.type(screen.getByLabelText('Redirect address'), 'flash://callback');
    await click(within(dialog()).getByRole('button', { name: 'Add app' }));
    const sec = await screen.findByRole('dialog', { name: 'Client secret' });
    expect(within(sec).getByTestId('secret-value').textContent).toMatch(/^pm_sk_[0-9a-f]{32}$/);
    await click(within(sec).getByRole('button', { name: 'I saved it' }));
    expect(screen.queryByTestId('secret-value')).toBeNull();
    expect(await screen.findByText(/4 apps/)).toBeInTheDocument();
  });

  it('turning sign-in off needs confirmation; turning it on does not', async () => {
    renderApp(<AppRoutes />, '/apps');
    const sw = await screen.findByRole('switch', { name: 'Sign-in for Dicto.' });
    await click(sw);
    expect(dialog()).toHaveTextContent('Turn off sign-in for Dicto.?');
    await click(within(dialog()).getByRole('button', { name: 'Turn off sign-in' }));
    expect(await screen.findByText('Sign-in turned off for Dicto..')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('switch', { name: 'Sign-in for Dicto.' })).toHaveAttribute('aria-checked', 'false'));
    await click(screen.getByRole('switch', { name: 'Sign-in for Dicto.' }));
    expect(await screen.findByText('Sign-in turned on for Dicto..')).toBeInTheDocument();
  });

  it('rotate secret and remove app go through confirm; empty state appears', async () => {
    renderApp(<AppRoutes />, '/apps');
    await screen.findByText(/3 apps/);
    await click(within(screen.getByRole('region', { name: 'Dicto.' })).getByRole('button', { name: 'New secret' }));
    await click(within(dialog()).getByRole('button', { name: 'Make new secret' }));
    await click(within(await screen.findByRole('dialog', { name: 'Client secret' })).getByRole('button', { name: 'I saved it' }));
    for (const name of ['Dicto.', 'Lexigram990', 'PicLingo']) {
      await click(within(await screen.findByRole('region', { name })).getByRole('button', { name: 'Remove' }));
      await click(within(dialog()).getByRole('button', { name: 'Remove app' }));
      expect(await screen.findByText(`${name} removed.`)).toBeInTheDocument();
    }
    expect(await screen.findByText('No apps yet')).toBeInTheDocument();
  });
});

describe('ip-blocking', () => {
  it('shows statuses, rules summary and filters', async () => {
    renderApp(<AppRoutes />, '/security');
    expect(within(await rowOf('192.0.2.188')).getByText(/Blocked · \d+ min left/)).toBeInTheDocument();
    expect(within(await rowOf('198.51.100.7')).getByText('Blocked permanently')).toBeInTheDocument();
    expect(within(await rowOf('203.0.113.45')).getByText('Watching · 2 of 5')).toBeInTheDocument();
    expect(await screen.findByText(/after 5 failed attempts within 15 minutes, an IP is blocked for 15 minutes, doubling/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Edit rules' })).toHaveAttribute('href', '/settings');
    await click(screen.getByRole('button', { name: /^Trusted/ }));
    expect(screen.queryByText('192.0.2.188')).toBeNull();
    expect(screen.getByText('Office')).toBeInTheDocument();
  });

  it('unblock removes the row with a toast; permanent block requires confirm', async () => {
    renderApp(<AppRoutes />, '/security');
    await click(within(await rowOf('198.51.100.7')).getByRole('button', { name: 'Unblock' }));
    expect(await screen.findByText('198.51.100.7 unblocked. Its failed attempts were reset.')).toBeInTheDocument();
    expect(screen.queryByText('198.51.100.7')).toBeNull();
    await click(within(await rowOf('192.0.2.188')).getByRole('button', { name: 'Block permanently' }));
    expect(dialog()).toHaveTextContent('Everyone sharing this network');
    await click(within(dialog()).getByRole('button', { name: 'Block permanently' }));
    expect(within(await rowOf('192.0.2.188')).getByText('Blocked permanently')).toBeInTheDocument();
  });

  it('trust modal validates the IP', async () => {
    renderApp(<AppRoutes />, '/security');
    await screen.findByText('192.0.2.188');
    await click(screen.getByRole('button', { name: 'Trust an IP' }));
    await userEvent.type(screen.getByLabelText('IP address'), 'hello');
    await click(within(dialog()).getByRole('button', { name: 'Trust IP' }));
    expect(await within(dialog()).findByRole('alert')).toHaveTextContent(/valid IPv4 or IPv6/);
    await userEvent.clear(screen.getByLabelText('IP address'));
    await userEvent.type(screen.getByLabelText('IP address'), '203.0.113.99');
    await click(within(dialog()).getByRole('button', { name: 'Trust IP' }));
    expect(within(await rowOf('203.0.113.99')).getByText('Trusted')).toBeInTheDocument();
  });
});

describe('admin-settings', () => {
  it('saves sections independently and updates the Security summary', async () => {
    renderApp(<AppRoutes />, '/settings');
    const tokens = await screen.findByRole('region', { name: 'Tokens' });
    const auto = screen.getByRole('region', { name: 'Auto-block rules' });
    const saveTokens = within(tokens).getByRole('button', { name: 'Save Tokens' });
    expect(saveTokens).toBeDisabled();
    await click(within(auto).getByRole('button', { name: '10 failed attempts' }));
    expect(within(auto).getByRole('button', { name: 'Save Auto-block rules' })).toBeEnabled();
    expect(saveTokens).toBeDisabled();
    await click(within(tokens).getByRole('button', { name: '24 hours' }));
    await click(saveTokens);
    expect(await screen.findByText('Tokens saved.')).toBeInTheDocument();
    expect(within(auto).getByRole('button', { name: '10 failed attempts' })).toHaveAttribute('aria-pressed', 'true');
    expect(within(auto).getByRole('button', { name: 'Save Auto-block rules' })).toBeEnabled();
  });

  it('regenerates the admin passcode after confirmation and shows it once', async () => {
    renderApp(<AppRoutes />, '/settings');
    await click(await screen.findByRole('button', { name: 'Make a new admin passcode' }));
    expect(dialog()).toHaveTextContent('every other device is signed out');
    await click(within(dialog()).getByRole('button', { name: 'Make new passcode' }));
    const p = await screen.findByRole('dialog', { name: 'Your new admin passcode' });
    expect(within(p).getByRole('group', { name: '20 emojis' }).children).toHaveLength(20);
    expect(p).toHaveTextContent('This is the only time the full passcode is shown.');
    await click(within(p).getByRole('button', { name: 'I’ve saved it' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('ip-blocking: automatic blocking rules', () => {
  it('doubles the block time on repeat and counts failures only inside the window', async () => {
    const { createMockApi, MOCK_CLIENT_IP, DEMO_ADMIN_PASSCODE } = await import('@/lib/api/mock');
    let t = 1_000_000_000_000;
    const a = createMockApi({ latencyMs: 0, now: () => t });
    const fail = () => a.adminSignIn('nope').catch((e) => e);
    for (let i = 0; i < 4; i++) await fail();
    const first = await fail();
    expect(first.code).toBe('blocked');
    expect(first.data.waitMin).toBe(15);
    t += 16 * 60_000; // block over
    for (let i = 0; i < 4; i++) await fail();
    const second = await fail();
    expect(second.data.waitMin).toBe(30);
    t += 31 * 60_000;
    await fail();
    t += 16 * 60_000; // beyond the 15-minute window: earlier failure no longer counts
    await fail();
    const ip = (await a.listIps()).find((e) => e.ip === MOCK_CLIENT_IP)!;
    expect(ip.fails).toBe(1);
    await a.adminSignIn(DEMO_ADMIN_PASSCODE);
  });
});
