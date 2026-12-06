import { authStore } from './auth-store';
import { createHttpApi, toApiError } from './http';
import { ApiError } from './types';

type Call = { url: string; init: RequestInit };
function fakeFetch(responses: Array<{ status?: number; body?: unknown }>) {
  const calls: Call[] = [];
  const f = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    const r = responses.shift() ?? { status: 200, body: {} };
    return new Response(r.status === 204 ? null : JSON.stringify(r.body ?? {}), { status: r.status ?? 200 });
  }) as unknown as typeof fetch;
  return { f, calls };
}
const err = (status: number, code: string, message: string, extra = {}) => ({ status, body: { success: false, error: { code, message, ...extra } } });

beforeEach(() => authStore.clear());

describe('toApiError', () => {
  it('maps wrong passcode with attempts left', () => {
    const e = toApiError(401, err(401, 'INVALID_CREDENTIALS', 'x', { attemptsLeft: 3 }).body);
    expect([e.code, e.data.attemptsLeft]).toEqual(['wrong', 3]);
  });
  it('maps pause to whole minutes, null to permanent (0)', () => {
    expect(toApiError(429, err(429, 'TOO_MANY_ATTEMPTS', 'x', { retryAfterSeconds: 61 }).body).data.waitMin).toBe(2);
    expect(toApiError(429, err(429, 'TOO_MANY_ATTEMPTS', 'x', { retryAfterSeconds: null }).body).data.waitMin).toBe(0);
  });
  it('maps validation, not found, forbidden and unauthorized by code', () => {
    expect(toApiError(422, err(422, 'VALIDATION_ERROR', 'm').body).code).toBe('validation');
    expect(toApiError(422, err(422, 'UNPROCESSABLE', 'm').body).code).toBe('validation');
    expect(toApiError(404, err(404, 'NOT_FOUND', 'm').body).code).toBe('not_found');
    expect(toApiError(403, err(403, 'FORBIDDEN', 'm').body).code).toBe('forbidden');
    expect(toApiError(401, err(401, 'UNAUTHORIZED', 'm').body).code).toBe('unauthorized');
  });
});

describe('http api', () => {
  it('admin sign-in stores the access token and sends it afterwards', async () => {
    const { f, calls } = fakeFetch([{ body: { accessToken: 'jwt-1', expiresIn: 900 } }, { body: { items: [], counts: {} } }, { body: [] }]);
    const api = createHttpApi({ fetch: f });
    await api.adminSignIn('🚀');
    expect(calls[0].url).toBe('/api/auth/admin/signin');
    expect(calls[0].init.body).toBe(JSON.stringify({ passcode: '🚀' }));
    expect((calls[0].init.headers as Record<string, string>).Authorization).toBeUndefined();
    expect(authStore.get()).toBe('jwt-1');
    await api.listUsers();
    expect((calls[1].init.headers as Record<string, string>).Authorization).toBe('Bearer jwt-1');
  });

  it('a 401 on an admin request clears the token and notifies', async () => {
    authStore.set('old');
    const seen: string[] = [];
    const off = authStore.onUnauthorized((m) => seen.push(m));
    const { f } = fakeFetch([err(401, 'UNAUTHORIZED', 'You were signed out after being away. Sign in again.')]);
    await expect(createHttpApi({ fetch: f }).listApps()).rejects.toBeInstanceOf(ApiError);
    expect(authStore.get()).toBeNull();
    expect(seen).toEqual(['You were signed out after being away. Sign in again.']);
    off();
  });

  it('a wrong end-user passcode does not end the admin session', async () => {
    authStore.set('keep');
    const { f } = fakeFetch([err(401, 'INVALID_CREDENTIALS', 'wrong', { attemptsLeft: 4 })]);
    await expect(createHttpApi({ fetch: f }).verifyPasscode('pm_x', 'abc')).rejects.toMatchObject({ code: 'wrong' });
    expect(authStore.get()).toBe('keep');
  });

  it('create user then issues a token, mapping expiry to minutes', async () => {
    authStore.set('t');
    const now = 1_000_000;
    const { f, calls } = fakeFetch([
      { status: 201, body: { user: { id: 'u1', name: 'Bao', email: 'b@x.co', appIds: ['dicto'], state: 'none', expiresAt: null, soon: false } } },
      { status: 201, body: { token: ['🍎'], expiresAt: new Date(now + 60 * 60_000).toISOString(), replaced: false } },
    ]);
    const r = await createHttpApi({ fetch: f, now: () => now }).createUser({ name: 'Bao', email: 'b@x.co', appIds: ['dicto'], generateToken: true });
    expect(calls[0].init.body).toBe(JSON.stringify({ name: 'Bao', email: 'b@x.co', appIds: ['dicto'] }));
    expect(calls[1].url).toBe('/api/admin/users/u1/tokens');
    expect(r.token?.lifetimeMin).toBe(60);
  });

  it('maps settings both ways', async () => {
    authStore.set('t');
    const dto = { tokenLifetime: '24h', autoBlock: { attempts: 10, window: 60, block: 1440, escalate: false }, sessionInactivity: 'never' };
    const { f, calls } = fakeFetch([{ body: { message: 'ok' } }, { body: dto }]);
    const s = await createHttpApi({ fetch: f }).saveSettings('autoblock', { attempts: 10, windowMin: 60, blockMin: 1440, escalate: false });
    expect(calls[0].url).toBe('/api/admin/settings/auto-block');
    expect(calls[0].init.body).toBe(JSON.stringify({ attempts: 10, window: 60, block: 1440, escalate: false }));
    expect(s.tokens.lifetimeMin).toBe(1440);
    expect(s.admin.idleMin).toBe(0);
  });

  it('encodes IPv6 in paths, handles 204, and turns a network failure into an ApiError', async () => {
    authStore.set('t');
    const { f, calls } = fakeFetch([{ status: 204 }]);
    await createHttpApi({ fetch: f }).removeTrust('2001:db8::1');
    expect(calls[0].url).toBe('/api/admin/security/ips/2001%3Adb8%3A%3A1/trust');
    const boom = (async () => { throw new TypeError('fail'); }) as unknown as typeof fetch;
    await expect(createHttpApi({ fetch: boom }).listApps()).rejects.toMatchObject({ code: 'network' });
  });

  it('passcode rotation splits the emoji string', async () => {
    authStore.set('t');
    const { f } = fakeFetch([{ body: { passcode: '🍎🍌🍇', message: 'm' } }]);
    expect((await createHttpApi({ fetch: f }).regenerateAdminPasscode()).passcode).toEqual(['🍎', '🍌', '🍇']);
  });
});
