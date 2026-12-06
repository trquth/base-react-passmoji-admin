import { authStore } from './auth-store';
import { parseToken } from '@/lib/emoji-token';
import {
  ApiError, type Api, type ClientApp, type IpEntry, type Platform, type Scope, type Settings, type TokenResult, type User,
} from './types';

const LIFETIME_MIN = { '15m': 15, '1h': 60, '24h': 1440 } as const;
const LIFETIME_KEY: Record<number, keyof typeof LIFETIME_MIN> = { 15: '15m', 60: '1h', 1440: '24h' };
const IDLE_MIN = { '15m': 15, '30m': 30, '1h': 60, never: 0 } as const;
const IDLE_KEY: Record<number, keyof typeof IDLE_MIN> = { 15: '15m', 30: '30m', 60: '1h', 0: 'never' };

interface ErrorBody { success: false; error: { code: string; message: string; attemptsLeft?: number; retryAfterSeconds?: number | null } }

/** Turns an API error body into an ApiError. Branches on the code, never on the message. */
export function toApiError(status: number, body: unknown): ApiError {
  const e = (body as ErrorBody | undefined)?.error;
  const message = e?.message ?? 'Something went wrong. Try again.';
  switch (e?.code) {
    case 'INVALID_CREDENTIALS': return new ApiError('wrong', message, { attemptsLeft: e.attemptsLeft ?? 0 });
    case 'TOO_MANY_ATTEMPTS': return new ApiError('blocked', message, { waitMin: e.retryAfterSeconds == null ? 0 : Math.max(1, Math.ceil(e.retryAfterSeconds / 60)) });
    case 'VALIDATION_ERROR':
    case 'UNPROCESSABLE': return new ApiError('validation', message);
    case 'NOT_FOUND': return new ApiError('not_found', message);
    case 'UNAUTHORIZED': return new ApiError('unauthorized', message);
    case 'FORBIDDEN': return new ApiError('forbidden', message);
    default: return status === 401 ? new ApiError('unauthorized', message) : new ApiError('validation', message);
  }
}

export interface HttpApiOptions { baseUrl?: string; fetch?: typeof fetch; now?: () => number }

export function createHttpApi(opts: HttpApiOptions = {}): Api {
  const base = opts.baseUrl ?? '/api';
  const doFetch = opts.fetch ?? ((...a: Parameters<typeof fetch>) => fetch(...a));
  const now = opts.now ?? Date.now;

  async function call<T>(method: string, path: string, body?: unknown, auth = true): Promise<T> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const token = auth ? authStore.get() : null;
    if (token) headers.Authorization = `Bearer ${token}`;
    let res: Response;
    try {
      res = await doFetch(`${base}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    } catch {
      throw new ApiError('network', 'Could not reach the server. Check your connection and try again.');
    }
    if (res.status === 204) return undefined as T;
    let json: unknown;
    try { json = await res.json(); } catch { json = undefined; }
    if (!res.ok) {
      const err = toApiError(res.status, json);
      // a refused admin session ends the session (not a wrong end-user passcode)
      if (auth && err.code === 'unauthorized') authStore.notifyUnauthorized(err.message);
      throw err;
    }
    return json as T;
  }

  const seg = encodeURIComponent;
  const ms = (iso: string | null) => (iso ? new Date(iso).getTime() : null);

  interface UserDto { id: string; name: string; email: string; appIds: string[]; state: User['state']; expiresAt: string | null; soon: boolean }
  const toUser = (u: UserDto, masked = ''): User => ({ id: u.id, name: u.name, email: u.email, appIds: u.appIds, state: u.state, tokenMasked: masked, expiresAt: ms(u.expiresAt), soon: u.soon });
  const toToken = (r: { token: string[]; expiresAt: string; replaced: boolean }): TokenResult => ({
    token: r.token, replaced: r.replaced, expiresAt: new Date(r.expiresAt).getTime(),
    lifetimeMin: Math.max(1, Math.round((new Date(r.expiresAt).getTime() - now()) / 60_000)),
  });

  interface AppDto { id: string; name: string; platform: string; redirectUri: string; scopes: string[]; clientId: string; enabled: boolean }
  const toApp = (a: AppDto): ClientApp => ({ id: a.id, name: a.name, platform: a.platform as Platform, clientId: a.clientId, redirectUri: a.redirectUri, scopes: a.scopes as Scope[], enabled: a.enabled });

  interface IpDto { ip: string; state: IpEntry['state']; fails: number; lastAttemptAt: string | null; apps: string[]; note: string; blockedUntil: string | null }
  interface SettingsDto { tokenLifetime: keyof typeof LIFETIME_MIN; autoBlock: { attempts: number; window: number; block: number; escalate: boolean }; sessionInactivity: keyof typeof IDLE_MIN }
  const toSettings = (s: SettingsDto): Settings => ({
    tokens: { lifetimeMin: LIFETIME_MIN[s.tokenLifetime] as Settings['tokens']['lifetimeMin'] },
    autoblock: { attempts: s.autoBlock.attempts as 3 | 5 | 10, windowMin: s.autoBlock.window as 5 | 15 | 60, blockMin: s.autoBlock.block as 15 | 60 | 1440, escalate: s.autoBlock.escalate },
    admin: { idleMin: IDLE_MIN[s.sessionInactivity] as Settings['admin']['idleMin'] },
  });
  const settings = async () => toSettings(await call<SettingsDto>('GET', '/admin/settings'));

  const api: Api = {
    async verifyPasscode(clientId, passcode) {
      const r = await call<{ redirectUri: string; message: string }>('POST', '/auth/signin', { clientId, passcode }, false);
      return { redirect: r.redirectUri, message: r.message };
    },
    async adminSignIn(passcode) {
      const r = await call<{ accessToken: string }>('POST', '/auth/admin/signin', { passcode }, false);
      authStore.set(r.accessToken);
    },
    async adminSignOut() {
      try { await call<void>('POST', '/auth/signout'); } finally { authStore.clear(); }
    },

    async listUsers() {
      const [users, log] = await Promise.all([
        call<{ items: UserDto[] }>('GET', '/admin/users'),
        call<Array<{ userId: string; masked: string; sentAt: string }>>('GET', '/admin/token-log').catch(() => []),
      ]);
      const latest = new Map<string, { masked: string; at: number }>();
      for (const l of log) {
        const at = new Date(l.sentAt).getTime();
        if (!latest.has(l.userId) || latest.get(l.userId)!.at < at) latest.set(l.userId, { masked: l.masked, at });
      }
      return users.items.map((u) => toUser(u, u.state === 'none' ? '' : latest.get(u.id)?.masked ?? ''));
    },
    async createUser(input) {
      const { user } = await call<{ user: UserDto }>('POST', '/admin/users', { name: input.name, email: input.email, appIds: input.appIds });
      const token = input.generateToken ? toToken(await call('POST', `/admin/users/${seg(user.id)}/tokens`, {})) : null;
      return { user: toUser(user), token };
    },
    async issueToken(id) {
      return toToken(await call('POST', `/admin/users/${seg(id)}/tokens`, {}));
    },
    async revokeToken(id) {
      await call('DELETE', `/admin/users/${seg(id)}/tokens/active`);
    },

    async listApps() {
      return (await call<AppDto[]>('GET', '/admin/apps')).map(toApp);
    },
    async createApp(input) {
      const r = await call<AppDto & { secret: string }>('POST', '/admin/apps', { name: input.name, platform: input.platform, redirectUri: input.redirectUri, scopes: input.scopes });
      return { app: toApp(r), secret: r.secret };
    },
    async setAppEnabled(id, enabled) {
      return toApp(await call<AppDto>('PATCH', `/admin/apps/${seg(id)}`, { enabled }));
    },
    async rotateSecret(id) {
      const r = await call<{ secret: string }>('POST', `/admin/apps/${seg(id)}/secret`);
      return { secret: r.secret };
    },
    async removeApp(id) {
      await call<void>('DELETE', `/admin/apps/${seg(id)}`);
    },

    async listIps() {
      const r = await call<{ items: IpDto[] }>('GET', '/admin/security/ips');
      return r.items.map((e) => ({ ip: e.ip, note: e.note, fails: e.fails, lastAttempt: ms(e.lastAttemptAt), apps: e.apps, state: e.state, blockedUntil: ms(e.blockedUntil) }));
    },
    async trustIp(ip, note) { await call('POST', '/admin/security/ips/trust', { ip: ip.trim(), note }); },
    async removeTrust(ip) { await call<void>('DELETE', `/admin/security/ips/${seg(ip)}/trust`); },
    async blockIp(ip) { await call('POST', `/admin/security/ips/${seg(ip)}/block`); },
    async unblockIp(ip) { await call('DELETE', `/admin/security/ips/${seg(ip)}/block`); },

    getSettings: settings,
    async saveSettings(section, value) {
      if (section === 'tokens') await call('PUT', '/admin/settings/tokens', { lifetime: LIFETIME_KEY[(value as Settings['tokens']).lifetimeMin] });
      else if (section === 'autoblock') {
        const v = value as Settings['autoblock'];
        await call('PUT', '/admin/settings/auto-block', { attempts: v.attempts, window: v.windowMin, block: v.blockMin, escalate: v.escalate });
      } else await call('PUT', '/admin/settings/session', { inactivity: IDLE_KEY[(value as Settings['admin']).idleMin] });
      return settings();
    },
    async regenerateAdminPasscode() {
      const r = await call<{ passcode: string }>('POST', '/admin/settings/admin-passcode', { confirm: true });
      return { passcode: parseToken(r.passcode) };
    },
  };
  return api;
}
