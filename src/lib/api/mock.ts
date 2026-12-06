import { generateToken, joinToken, maskToken, parseToken, randomHex, TOKEN_LENGTH } from '@/lib/emoji-token';
import { isSafeRedirect, isValidEmail, isValidIp } from './validate';
import { authStore } from './auth-store';
import {
  ApiError, type Api, type ClientApp, type IpEntry, type NewAppInput, type NewUserInput, type Settings, type TokenResult, type User,
} from './types';

/** Demo admin passcode for the mock backend (replaced by the real backend later). */
export const DEMO_ADMIN_PASSCODE = '🚀🍉🔑🌙🐢🎈🌻🍎⚓🔔🍒🌈🐶🧊🎵🍋🌵⭐🚲🍄';
/** The IP the mock backend pretends the browser has. */
export const MOCK_CLIENT_IP = '198.51.100.99';

const MIN = 60_000;
const initials = (s: string) => s.trim().charAt(0).toUpperCase();

export function createMockApi(opts: { latencyMs?: number; now?: () => number } = {}): Api & { setLatency(ms: number): void } {
  let latency = opts.latencyMs ?? 300;
  const now = opts.now ?? Date.now;
  const wait = <T,>(v: () => T): Promise<T> =>
    new Promise((res, rej) =>
      setTimeout(() => {
        try {
          res(v());
        } catch (e) {
          rej(e);
        }
      }, latency),
    );

  let seq = 10;
  const tokens = new Map<string, string>(); // userId -> full token (mock only)
  let adminPasscode = DEMO_ADMIN_PASSCODE;
  let settings: Settings = {
    tokens: { lifetimeMin: 60 },
    autoblock: { attempts: 5, windowMin: 15, blockMin: 15, escalate: true },
    admin: { idleMin: 30 },
  };

  type Row = Omit<User, 'state'> & { state: Exclude<User['state'], 'expired'> };
  const demo = ['🐢', '🍒', '🔔', '🌈', '🍌', '🚲', '🎁', '🌙', '🔥', '🍄', '⭐', '🐶', '💧', '🥕', '⚓', '🍇', '🎵', '🌻', '🧊', '🚀'];
  const mkRow = (id: string, name: string, email: string, appIds: string[], state: Row['state'], minLeft: number | null): Row => ({
    id, name, email, appIds, state, soon: false,
    tokenMasked: state === 'none' ? '' : maskToken(demo),
    expiresAt: minLeft === null ? null : now() + minLeft * MIN,
  });
  const users: Row[] = [
    mkRow('1', 'Linh Tran', 'linh.tran@example.com', ['lexigram', 'piclingo'], 'active', 42),
    mkRow('2', 'Minh Nguyen', 'minh.n@example.com', ['dicto'], 'none', null),
    mkRow('3', 'An Pham', 'an.pham@example.com', ['dicto', 'lexigram', 'piclingo'], 'active', 6),
    mkRow('4', 'Hoa Le', 'hoa.le@example.com', ['piclingo'], 'revoked', null),
  ];
  const view = (r: Row): User => ({ ...r, state: r.state === 'active' && r.expiresAt !== null && r.expiresAt <= now() ? 'expired' : r.state, soon: r.state === 'active' && r.expiresAt !== null && r.expiresAt - now() <= 10 * MIN });

  const apps: ClientApp[] = [
    { id: 'dicto', name: 'Dicto.', platform: 'macOS app', clientId: 'pm_dicto_7f3a91', redirectUri: 'dicto://callback', scopes: ['profile', 'email'], enabled: true },
    { id: 'lexigram', name: 'Lexigram990', platform: 'Web', clientId: 'pm_lexigram990_2c8e04', redirectUri: 'https://lexigram990.example.com/callback', scopes: ['profile', 'email'], enabled: true },
    { id: 'piclingo', name: 'PicLingo', platform: 'iOS', clientId: 'pm_piclingo_b91d5e', redirectUri: 'piclingo://callback', scopes: ['profile'], enabled: true },
  ];

  const mkIp = (ip: string, fails: number, ago: number, appsTried: string[], state: IpEntry['state'], blockedMin: number | null, note = ''): IpEntry => ({
    ip, note, fails, lastAttempt: now() - ago * MIN, apps: appsTried, state, blockedUntil: blockedMin === null ? null : now() + blockedMin * MIN,
  });
  const ips: IpEntry[] = [
    mkIp('192.0.2.188', 9, 3, ['Dicto.', 'Lexigram990'], 'temp', 11),
    mkIp('198.51.100.7', 12, 40, ['PicLingo'], 'perm', null),
    mkIp('203.0.113.45', 2, 8, ['Lexigram990'], 'watch', null),
    mkIp('203.0.113.10', 0, 600, [], 'trusted', null, 'Office'),
  ];

  const blockCount = new Map<string, number>(); // times each IP has been auto-blocked
  const lifetimeLabel = () => settings.tokens.lifetimeMin;

  const issue = (row: Row): TokenResult => {
    const replaced = row.state === 'active';
    const token = generateToken();
    tokens.set(row.id, joinToken(token));
    row.state = 'active';
    row.tokenMasked = maskToken(token);
    row.expiresAt = now() + lifetimeLabel() * MIN;
    return { token, replaced, lifetimeMin: lifetimeLabel(), expiresAt: row.expiresAt! };
  };
  const findUser = (id: string) => {
    const u = users.find((x) => x.id === id);
    if (!u) throw new ApiError('not_found', 'User not found.');
    return u;
  };
  const findApp = (id: string) => {
    const a = apps.find((x) => x.id === id);
    if (!a) throw new ApiError('not_found', 'App not found.');
    return a;
  };
  const findIp = (ip: string) => {
    const e = ips.find((x) => x.ip === ip);
    if (!e) throw new ApiError('not_found', 'IP not found.');
    return e;
  };

  /** record a failed attempt from the browser's IP; throws wrong or blocked */
  const failAttempt = (appName: string | null): never => {
    const rules = settings.autoblock;
    let e = ips.find((x) => x.ip === MOCK_CLIENT_IP);
    if (!e) {
      e = { ip: MOCK_CLIENT_IP, note: '', fails: 0, lastAttempt: null, apps: [], state: 'watch', blockedUntil: null };
      ips.push(e);
    }
    // failures only count inside the "counted within" window
    if (e.lastAttempt !== null && now() - e.lastAttempt > rules.windowMin * MIN) e.fails = 0;
    e.lastAttempt = now();
    if (appName && !e.apps.includes(appName)) e.apps.push(appName);
    if (e.state === 'trusted') throw new ApiError('wrong', 'That passcode is wrong or has expired.', { attemptsLeft: rules.attempts, pauseMin: rules.blockMin });
    e.fails += 1;
    if (e.fails >= rules.attempts) {
      const times = (blockCount.get(e.ip) ?? 0) + 1;
      blockCount.set(e.ip, times);
      const minutes = rules.blockMin * (rules.escalate ? 2 ** (times - 1) : 1);
      e.state = 'temp';
      e.blockedUntil = now() + minutes * MIN;
      throw new ApiError('blocked', 'Sign-in is paused.', { waitMin: minutes });
    }
    throw new ApiError('wrong', 'That passcode is wrong or has expired.', { attemptsLeft: rules.attempts - e.fails, pauseMin: rules.blockMin });
  };
  const checkBlocked = () => {
    const e = ips.find((x) => x.ip === MOCK_CLIENT_IP);
    if (!e) return;
    if (e.state === 'perm') throw new ApiError('blocked', 'Sign-in is paused.', { waitMin: 0 });
    if (e.state === 'temp') {
      if (e.blockedUntil && e.blockedUntil > now()) throw new ApiError('blocked', 'Sign-in is paused.', { waitMin: Math.ceil((e.blockedUntil - now()) / MIN) });
      e.state = 'watch';
      e.blockedUntil = null;
      e.fails = 0;
    }
  };
  const resetFails = () => {
    const e = ips.find((x) => x.ip === MOCK_CLIENT_IP);
    if (e && e.state === 'watch') e.fails = 0;
  };

  return {
    setLatency: (ms) => { latency = ms; },

    verifyPasscode: (clientId, passcode) =>
      wait(() => {
        const app = apps.find((a) => a.clientId === clientId);
        if (!app) throw new ApiError('not_found', 'App not found.');
        if (!app.enabled) throw new ApiError('forbidden', `Sign-in to ${app.name} is turned off.`);
        checkBlocked();
        const parsed = parseToken(passcode);
        const full = joinToken(parsed);
        const owner = parsed.length === TOKEN_LENGTH ? users.find((u) => view(u).state === 'active' && tokens.get(u.id) === full) : undefined;
        if (!owner || !owner.appIds.includes(app.id)) return failAttempt(app.name);
        resetFails();
        return { redirect: app.redirectUri, message: `Taking you back to ${app.name}…` };
      }),
    adminSignIn: (passcode) =>
      wait(() => {
        checkBlocked();
        if (joinToken(parseToken(passcode)) !== adminPasscode) return failAttempt(null);
        resetFails();
        authStore.set('mock-session');
      }),
    adminSignOut: () => wait(() => { authStore.clear(); }),

    listUsers: () => wait(() => users.map(view)),
    createUser: (input: NewUserInput) =>
      wait(() => {
        if (!input.name.trim()) throw new ApiError('validation', 'Enter a name.');
        if (!isValidEmail(input.email)) throw new ApiError('validation', 'Enter a valid email address.');
        if (!input.appIds.length) throw new ApiError('validation', 'Pick at least one app.');
        const row: Row = { id: String(++seq), name: input.name.trim(), email: input.email.trim(), appIds: input.appIds, state: 'none', tokenMasked: '', expiresAt: null, soon: false };
        users.push(row);
        return { user: view(row), token: input.generateToken ? issue(row) : null };
      }),
    issueToken: (id) => wait(() => issue(findUser(id))),
    revokeToken: (id) =>
      wait(() => {
        const u = findUser(id);
        tokens.delete(id);
        u.state = 'revoked';
        u.expiresAt = null;
      }),

    listApps: () => wait(() => apps.map((a) => ({ ...a }))),
    createApp: (input: NewAppInput) =>
      wait(() => {
        if (!input.name.trim()) throw new ApiError('validation', 'Enter an app name.');
        if (!isSafeRedirect(input.redirectUri)) throw new ApiError('validation', 'Use an https:// address or the app’s own scheme. Plain http:// is not allowed.');
        const app: ClientApp = {
          id: input.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + (++seq),
          name: input.name.trim(), platform: input.platform, clientId: 'pm_ci_' + randomHex(4), redirectUri: input.redirectUri.trim(), scopes: input.scopes, enabled: true,
        };
        apps.push(app);
        return { app: { ...app }, secret: 'pm_sk_' + randomHex(16) };
      }),
    setAppEnabled: (id, enabled) => wait(() => { const a = findApp(id); a.enabled = enabled; return { ...a }; }),
    rotateSecret: (id) => wait(() => { findApp(id); return { secret: 'pm_sk_' + randomHex(16) }; }),
    removeApp: (id) => wait(() => { findApp(id); apps.splice(apps.findIndex((a) => a.id === id), 1); }),

    listIps: () => wait(() => ips.map((e) => ({ ...e }))),
    trustIp: (ip, note) =>
      wait(() => {
        if (!isValidIp(ip)) throw new ApiError('validation', 'Enter a valid IPv4 or IPv6 address.');
        const e = ips.find((x) => x.ip === ip.trim());
        if (e) { e.state = 'trusted'; e.note = note; e.fails = 0; e.blockedUntil = null; }
        else ips.push({ ip: ip.trim(), note, fails: 0, lastAttempt: null, apps: [], state: 'trusted', blockedUntil: null });
      }),
    removeTrust: (ip) => wait(() => { findIp(ip); ips.splice(ips.findIndex((x) => x.ip === ip), 1); }),
    blockIp: (ip) => wait(() => { const e = findIp(ip); e.state = 'perm'; e.blockedUntil = null; }),
    unblockIp: (ip) => wait(() => { findIp(ip); ips.splice(ips.findIndex((x) => x.ip === ip), 1); }),

    getSettings: () => wait(() => structuredClone(settings)),
    saveSettings: (section, value) => wait(() => { settings = { ...settings, [section]: value }; return structuredClone(settings); }),
    regenerateAdminPasscode: () => wait(() => { const p = generateToken(); adminPasscode = joinToken(p); return { passcode: p }; }),
  };
}
