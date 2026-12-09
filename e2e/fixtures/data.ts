import type { AdminAccountDto } from "~/api/dtos/responses/admin-response.model";
import type { AppDto } from "~/api/dtos/responses/app-response.model";
import type { IpDto } from "~/api/dtos/responses/ip-response.model";
import type { SettingsResponseDto } from "~/api/dtos/responses/settings-response.model";
import type { UserDto } from "~/api/dtos/responses/user-response.model";
import { EMOJI_SET } from "~/utils/emoji-code.util";

/** Data matching the API's demo seed (SEED_DEMO=true), typed with the app's DTOs. Tokens and passcodes are fake: 20 emojis from the set. */
const MIN = 60_000;
const iso = (offsetMin: number) => new Date(Date.now() + offsetMin * MIN).toISOString();

export const OWNER = { id: "a1", name: "Linh Tran", email: "admin@example.com", role: "owner" as const };
export const ADMIN_ROLE = { id: "a2", name: "Mai Do", email: "mai.do@example.com", role: "admin" as const };

export const ADMINS = (me: "owner" | "admin"): AdminAccountDto[] => [
  { id: "a1", name: OWNER.name, email: OWNER.email, role: "owner", lastSignInAt: iso(0), you: me === "owner" },
  { id: "a2", name: ADMIN_ROLE.name, email: ADMIN_ROLE.email, role: "admin", lastSignInAt: iso(-2 * 24 * 60), you: me === "admin" },
];

export const APPS: AppDto[] = [
  { id: "app1", name: "Dicto.", platform: "macOS app", clientId: "pm_dicto_4b1f9a", redirectUri: "dicto://auth/callback", scopes: ["profile", "email"], enabled: true, createdAt: iso(-90 * 24 * 60) },
  { id: "app2", name: "Lexigram990", platform: "Web", clientId: "pm_lexigram990_2c8e04", redirectUri: "https://lexigram990.com/auth/callback", scopes: ["profile", "email"], enabled: true, createdAt: iso(-60 * 24 * 60) },
  { id: "app3", name: "PicLingo", platform: "iOS", clientId: "pm_piclingo_7d03bc", redirectUri: "piclingo://auth", scopes: ["profile"], enabled: true, createdAt: iso(-30 * 24 * 60) },
];

export const USERS: UserDto[] = [
  { id: "u1", name: "Linh Tran", email: "linh.tran@example.com", appIds: ["app2", "app3"], state: "active", expiresAt: iso(42), soon: false },
  { id: "u2", name: "Minh Nguyen", email: "minh.n@example.com", appIds: ["app1"], state: "none", expiresAt: null, soon: false },
  { id: "u3", name: "An Pham", email: "an.pham@example.com", appIds: ["app1", "app2", "app3"], state: "active", expiresAt: iso(8), soon: true },
  { id: "u4", name: "Hoa Le", email: "hoa.le@example.com", appIds: ["app3"], state: "revoked", expiresAt: null, soon: false },
  { id: "u5", name: "Quang Vo", email: "quang.vo@example.com", appIds: ["app1", "app2"], state: "expired", expiresAt: null, soon: false },
];

export const IPS: IpDto[] = [
  { ip: "203.0.113.42", state: "temp", fails: 14, limit: 5, lastAttemptAt: iso(-2), apps: ["Lexigram990", "PicLingo"], note: "", blockedUntil: iso(12) },
  { ip: "198.51.100.7", state: "temp", fails: 6, limit: 5, lastAttemptAt: iso(-9), apps: ["Dicto."], note: "", blockedUntil: iso(6) },
  { ip: "192.0.2.188", state: "watch", fails: 3, limit: 5, lastAttemptAt: iso(-25), apps: ["Lexigram990"], note: "", blockedUntil: null },
  { ip: "203.0.113.99", state: "perm", fails: 62, limit: 5, lastAttemptAt: iso(-60), apps: ["Dicto.", "Lexigram990", "PicLingo"], note: "", blockedUntil: null },
  { ip: "198.51.100.23", state: "trusted", fails: 0, limit: 5, lastAttemptAt: null, apps: [], note: "Home network", blockedUntil: null },
];

export const SETTINGS: SettingsResponseDto = { tokenLifetime: "1h", autoBlock: { attempts: 5, window: 15, block: 15, escalate: true }, sessionInactivity: "30m" };

/** A fake 20-emoji code: the first 20 of the set, rotated by `shift` so each one differs */
export const fakeCode = (shift = 0): string[] => Array.from({ length: 20 }, (_, i) => EMOJI_SET[(i + shift) % EMOJI_SET.length]);
