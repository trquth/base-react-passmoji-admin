import type { HandlerMap, LoggedRequest, MockReply } from "../support/mock-api";
import { failure, ok } from "../support/mock-api";
import { ADMINS, ADMIN_ROLE, APPS, IPS, OWNER, SETTINGS, USERS, fakeCode } from "./data";
import type { UserDto } from "~/api/dtos/responses/user-response.model";
import type { AppDto } from "~/api/dtos/responses/app-response.model";
import type { IpDto } from "~/api/dtos/responses/ip-response.model";
import type { AdminAccountDto } from "~/api/dtos/responses/admin-response.model";

const MIN = 60_000;
const body = (req: LoggedRequest) => (req.json ?? {}) as Record<string, unknown>;
const ROLE_ONLY = failure(403, "ADMIN_ROLE_REQUIRED", "Only the owner can open this part of Passmoji Admin.");

/**
 * A working API for every endpoint the admin calls, with state in these closures so a test can add a user and see it.
 * Each test gets fresh data. An Admin-role session gets 403 ADMIN_ROLE_REQUIRED on the owner-only routes.
 */
export function defaultHandlers(role: "owner" | "admin"): HandlerMap {
  const owner = <T extends (req: LoggedRequest) => MockReply>(fn: T) => (req: LoggedRequest): MockReply => (role === "owner" ? fn(req) : ROLE_ONLY);
  const users: UserDto[] = USERS.map((u) => ({ ...u }));
  const apps: AppDto[] = APPS.map((a) => ({ ...a }));
  const ips: IpDto[] = IPS.map((i) => ({ ...i }));
  const admins: AdminAccountDto[] = ADMINS(role);
  const settings = { ...SETTINGS, autoBlock: { ...SETTINGS.autoBlock } };
  const log: Array<{ userId: string; email: string; channel: string; sentAt: string; expiresAt: string; masked: string }> = [
    { userId: "u1", email: "linh.tran@example.com", channel: "email", sentAt: new Date(Date.now() - 18 * MIN).toISOString(), expiresAt: new Date(Date.now() + 42 * MIN).toISOString(), masked: "🍎🍌🍇 •••" },
    { userId: "u4", email: "hoa.le@example.com", channel: "email", sentAt: new Date(Date.now() - 600 * MIN).toISOString(), expiresAt: new Date(Date.now() - 540 * MIN).toISOString(), masked: "🎵🍋🌵 •••" },
  ];
  let seq = 100;
  let shift = 3;
  const held = new Map<string, boolean>();

  const userCounts = () => ({ all: users.length, active: users.filter((u) => u.state === "active").length, revoked: users.filter((u) => u.state === "revoked").length, none: users.filter((u) => u.state === "none" || u.state === "expired").length });
  const ipCounts = () => ({ all: ips.length, blocked: ips.filter((i) => i.state === "temp" || i.state === "perm").length, watch: ips.filter((i) => i.state === "watch").length, trusted: ips.filter((i) => i.state === "trusted").length });
  const lifetimeMin = () => ({ "15m": 15, "1h": 60, "24h": 1440 })[settings.tokenLifetime];
  const findUser = (id: string) => users.find((u) => u.id === id);
  const findApp = (id: string) => apps.find((a) => a.id === id);

  return {
    // Server and session
    "GET /health": () => ok({ status: "ok", version: "0.3.0", db: "up" }),
    "GET /admin/me": () => ok(role === "owner" ? OWNER : ADMIN_ROLE),
    "POST /auth/admin/signin": () => ok({ accessToken: "e2e-access-token", expiresIn: 43200, admin: OWNER }),
    "POST /auth/signin": () => ok({ redirectUri: "http://localhost:4180/redirected", message: "Taking you back to Lexigram990…", user: { id: "u1" } }),
    "POST /auth/signout": () => ok({ message: "Signed out." }),

    // Users (both roles)
    "GET /admin/users": (req) => {
      const q = (req.query.q ?? "").toLowerCase();
      const f = req.query.filter ?? "all";
      const items = users.filter((u) => (!q || u.name.toLowerCase().includes(q) || u.email.includes(q)) && (f === "all" || (f === "none" ? u.state === "none" || u.state === "expired" : u.state === f)));
      return ok({ items, counts: userCounts() });
    },
    "POST /admin/users": (req) => {
      const b = body(req);
      if (users.some((u) => u.email === String(b.email).toLowerCase())) return failure(422, "UNPROCESSABLE", "A user with this email already exists.");
      const user: UserDto = { id: `u${++seq}`, name: String(b.name), email: String(b.email).toLowerCase(), appIds: b.appIds as string[], state: "none", expiresAt: null, soon: false };
      users.unshift(user);
      return ok({ user }, 201);
    },
    "POST /admin/users/:id/tokens": (req) => {
      const u = findUser(req.params.id);
      if (!u) return failure(404, "NOT_FOUND", "User not found.");
      const replaced = u.state === "active";
      const expiresAt = new Date(Date.now() + lifetimeMin() * MIN).toISOString();
      Object.assign(u, { state: "active", expiresAt, soon: false });
      held.set(u.id, true);
      return ok({ token: fakeCode(shift++), expiresAt, replaced }, 201);
    },
    "DELETE /admin/users/:id/tokens/active": (req) => {
      const u = findUser(req.params.id);
      if (!u) return failure(404, "NOT_FOUND", "User not found.");
      if (u.state !== "active") return failure(409, "UNPROCESSABLE", "This user has no active token.");
      Object.assign(u, { state: "revoked", expiresAt: null, soon: false });
      return ok({ message: `Token for ${u.name} revoked.` });
    },
    "POST /admin/users/:id/tokens/send": (req) => {
      const u = findUser(req.params.id);
      if (!u) return failure(404, "NOT_FOUND", "User not found.");
      if (!held.get(u.id)) return failure(409, "UNPROCESSABLE", "Generate a token first.");
      log.push({ userId: u.id, email: u.email, channel: "email", sentAt: new Date().toISOString(), expiresAt: u.expiresAt ?? new Date().toISOString(), masked: "🍎🍌🍇 •••" });
      return ok({ message: `Token sent to ${u.email}.` });
    },
    "GET /admin/token-log": owner(() => ok(log)),
    "GET /admin/apps/options": () => ok(apps.map((a) => ({ id: a.id, name: a.name, letter: a.name.charAt(0).toUpperCase() }))),

    // Apps (owner)
    "GET /admin/apps": owner(() => ok(apps)),
    "POST /admin/apps": owner((req) => {
      const b = body(req);
      if (apps.some((a) => a.name.toLowerCase() === String(b.name).toLowerCase())) return failure(422, "UNPROCESSABLE", "An app with this name already exists.");
      const app: AppDto = { id: `app${++seq}`, name: String(b.name), platform: String(b.platform), clientId: `pm_${String(b.name).toLowerCase().replace(/\W/g, "")}_a1b2c3`, redirectUri: String(b.redirectUri), scopes: b.scopes as string[], enabled: true, createdAt: new Date().toISOString() };
      apps.push(app);
      return ok({ ...app, secret: "pm_sk_0123456789abcdef0123456789abcdef" }, 201);
    }),
    "PATCH /admin/apps/:id": owner((req) => {
      const a = findApp(req.params.id);
      if (!a) return failure(404, "NOT_FOUND", "App not found.");
      a.enabled = Boolean(body(req).enabled);
      return ok(a);
    }),
    "DELETE /admin/apps/:id": owner((req) => {
      const i = apps.findIndex((a) => a.id === req.params.id);
      if (i < 0) return failure(404, "NOT_FOUND", "App not found.");
      apps.splice(i, 1);
      return ok(undefined, 204);
    }),
    "POST /admin/apps/:id/secret": owner((req) => {
      const a = findApp(req.params.id);
      if (!a) return failure(404, "NOT_FOUND", "App not found.");
      return ok({ id: a.id, clientId: a.clientId, secret: "pm_sk_fedcba9876543210fedcba9876543210" });
    }),

    // Security (owner)
    "GET /admin/security/ips": owner((req) => {
      const f = req.query.filter ?? "all";
      const items = ips.filter((i) => f === "all" || (f === "blocked" ? i.state === "temp" || i.state === "perm" : i.state === f));
      return ok({ items, counts: ipCounts() });
    }),
    "POST /admin/security/ips/trust": owner((req) => {
      const b = body(req);
      const existing = ips.find((i) => i.ip === b.ip);
      if (existing?.state === "trusted") return failure(422, "UNPROCESSABLE", "This IP is already trusted.");
      if (existing) Object.assign(existing, { state: "trusted", fails: 0, blockedUntil: null, note: String(b.note ?? "") });
      else ips.push({ ip: String(b.ip), state: "trusted", fails: 0, limit: settings.autoBlock.attempts, lastAttemptAt: null, apps: [], note: String(b.note ?? ""), blockedUntil: null });
      return ok({ ip: b.ip, state: "trusted", note: b.note ?? "" }, 201);
    }),
    "DELETE /admin/security/ips/:ip/trust": owner((req) => {
      const i = ips.findIndex((x) => x.ip === req.params.ip && x.state === "trusted");
      if (i < 0) return failure(404, "NOT_FOUND", "This IP is not trusted.");
      ips.splice(i, 1);
      return ok(undefined, 204);
    }),
    "POST /admin/security/ips/:ip/block": owner((req) => {
      const i = ips.find((x) => x.ip === req.params.ip);
      if (!i) return failure(404, "NOT_FOUND", "This IP is not known.");
      Object.assign(i, { state: "perm", blockedUntil: null });
      return ok({ message: `${i.ip} is blocked permanently.` });
    }),
    "DELETE /admin/security/ips/:ip/block": owner((req) => {
      const i = ips.find((x) => x.ip === req.params.ip && (x.state === "temp" || x.state === "perm"));
      if (!i) return failure(404, "NOT_FOUND", "This IP is not blocked.");
      Object.assign(i, { state: "watch", fails: 0, blockedUntil: null });
      return ok({ message: `${i.ip} unblocked.` });
    }),

    // Settings (owner)
    "GET /admin/settings": owner(() => ok(settings)),
    "PUT /admin/settings/tokens": owner((req) => { settings.tokenLifetime = body(req).lifetime as typeof settings.tokenLifetime; return ok({ message: "Token settings saved.", tokenLifetime: settings.tokenLifetime }); }),
    "PUT /admin/settings/auto-block": owner((req) => { settings.autoBlock = body(req) as typeof settings.autoBlock; return ok({ message: "Auto-block rules saved.", autoBlock: settings.autoBlock }); }),
    "PUT /admin/settings/session": owner((req) => { settings.sessionInactivity = body(req).inactivity as typeof settings.sessionInactivity; return ok({ message: "Admin account settings saved.", sessionInactivity: settings.sessionInactivity }); }),
    "POST /admin/settings/admin-passcode": owner(() => ok({ passcode: fakeCode(7).join(""), message: "This is the only time the full passcode is shown." })),

    // Admins (owner)
    "GET /admin/admins": owner(() => ok(admins)),
    "POST /admin/admins": owner((req) => {
      const b = body(req);
      if (b.ownerPasscode !== "owner-passcode") return failure(401, "INVALID_CREDENTIALS", "That passcode is not right.", { attemptsLeft: 4 });
      if (admins.some((a) => a.email === String(b.email).toLowerCase())) return failure(422, "EMAIL_TAKEN", "An admin with this email already exists.");
      const admin: AdminAccountDto = { id: `a${++seq}`, name: String(b.name), email: String(b.email).toLowerCase(), role: b.role as "owner" | "admin", lastSignInAt: null, you: false };
      admins.push(admin);
      held.set(admin.id, true);
      // As the API answers: no lastSignInAt or you, and the passcode as one string
      return ok({ admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role }, passcode: fakeCode(11).join("") }, 201);
    }),
    "POST /admin/admins/:id/passcode/send": owner((req) => {
      const a = admins.find((x) => x.id === req.params.id);
      return a ? ok({ message: `Passcode sent to ${a.email}.` }) : failure(404, "ADMIN_NOT_FOUND", "Admin not found.");
    }),
    "DELETE /admin/admins/:id": owner((req) => {
      if (body(req).ownerPasscode !== "owner-passcode") return failure(401, "INVALID_CREDENTIALS", "That passcode is not right.", { attemptsLeft: 4 });
      const i = admins.findIndex((a) => a.id === req.params.id);
      if (i < 0) return failure(404, "ADMIN_NOT_FOUND", "Admin not found.");
      if (admins[i].you) return failure(422, "CANNOT_REMOVE_SELF", "You can't remove yourself.");
      admins.splice(i, 1);
      return ok(undefined, 204);
    }),
  };
}
