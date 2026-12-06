export type UserState = 'active' | 'none' | 'revoked' | 'expired';
export interface User {
  id: string;
  name: string;
  email: string;
  /** ids of the apps the user can sign in to */
  appIds: string[];
  state: UserState;
  /** masked, e.g. "🐢🍒🔔 •••"; empty when the API has no masked value */
  tokenMasked: string;
  expiresAt: number | null;
  soon: boolean;
}
export interface NewUserInput { name: string; email: string; appIds: string[]; generateToken: boolean }
export interface TokenResult { token: string[]; replaced: boolean; lifetimeMin: number; expiresAt: number }

export type Platform = 'macOS app' | 'Web' | 'iOS' | 'Android';
export type Scope = 'profile' | 'email';
export interface ClientApp {
  id: string;
  name: string;
  platform: Platform;
  clientId: string;
  redirectUri: string;
  scopes: Scope[];
  enabled: boolean;
}
export interface NewAppInput { name: string; platform: Platform; redirectUri: string; scopes: Scope[] }

export type IpState = 'watch' | 'temp' | 'perm' | 'trusted';
export interface IpEntry {
  ip: string;
  note: string;
  fails: number;
  lastAttempt: number | null;
  /** names of the apps the IP tried */
  apps: string[];
  state: IpState;
  blockedUntil: number | null;
}

export interface Settings {
  tokens: { lifetimeMin: 15 | 60 | 1440 };
  autoblock: { attempts: 3 | 5 | 10; windowMin: 5 | 15 | 60; blockMin: 15 | 60 | 1440; escalate: boolean };
  admin: { idleMin: 15 | 30 | 60 | 0 };
}

export type ApiErrorCode = 'wrong' | 'blocked' | 'validation' | 'not_found' | 'unauthorized' | 'forbidden' | 'network';
export class ApiError extends Error {
  constructor(
    public code: ApiErrorCode,
    message: string,
    public data: { attemptsLeft?: number; waitMin?: number; pauseMin?: number } = {},
  ) {
    super(message);
  }
}

export interface VerifyResult { redirect: string; message: string }

export interface Api {
  // auth
  verifyPasscode(clientId: string, passcode: string): Promise<VerifyResult>;
  adminSignIn(passcode: string): Promise<void>;
  adminSignOut(): Promise<void>;
  // users
  listUsers(): Promise<User[]>;
  createUser(input: NewUserInput): Promise<{ user: User; token: TokenResult | null }>;
  issueToken(id: string): Promise<TokenResult>;
  revokeToken(id: string): Promise<void>;
  // apps
  listApps(): Promise<ClientApp[]>;
  createApp(input: NewAppInput): Promise<{ app: ClientApp; secret: string }>;
  setAppEnabled(id: string, enabled: boolean): Promise<ClientApp>;
  rotateSecret(id: string): Promise<{ secret: string }>;
  removeApp(id: string): Promise<void>;
  // security
  listIps(): Promise<IpEntry[]>;
  trustIp(ip: string, note: string): Promise<void>;
  removeTrust(ip: string): Promise<void>;
  blockIp(ip: string): Promise<void>;
  unblockIp(ip: string): Promise<void>;
  // settings
  getSettings(): Promise<Settings>;
  saveSettings<K extends keyof Settings>(section: K, value: Settings[K]): Promise<Settings>;
  regenerateAdminPasscode(): Promise<{ passcode: string[] }>;
}
