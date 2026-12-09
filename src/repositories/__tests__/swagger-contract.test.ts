import { describe, expect, it } from "vitest";
import snapshot from "../../../openspec/api/swagger.snapshot.json";
import type ApiBase from "~/api/core/api-base";
import { AdminRepository } from "../api/admin.repo";
import { AppRepository } from "../api/app.repo";
import { AuthRepository } from "../api/auth.repo";
import { HealthRepository } from "../api/health.repo";
import { IpRepository } from "../api/ip.repo";
import { SettingsRepository } from "../api/settings.repo";
import { UserRepository } from "../api/user.repo";

interface Op { body: string[]; required: string[]; query: string[]; status: number }
const ops = snapshot.operations as Record<string, Op>;

interface Call { method: string; path: string; body?: Record<string, unknown>; params?: Record<string, unknown> }

/** Records the call a repository makes; the answer is empty, so mapping may throw after the call is recorded */
function recorder() {
  const calls: Call[] = [];
  const api = {
    request: async (method: string, path: string, body?: Record<string, unknown>, config?: { params?: Record<string, unknown> }) => {
      calls.push({ method, path, body, params: config?.params });
      return { data: undefined };
    },
  } as unknown as ApiBase;
  return { api, calls };
}

const run = async (fn: () => Promise<unknown>) => { try { await fn(); } catch { /* mapping of the empty answer */ } };

/** One entry per repository method: how to call it, with realistic arguments */
const CALLS: Array<[string, (a: ApiBase) => Promise<unknown>]> = [
  ["auth.adminSignIn", (a) => new AuthRepository(a).adminSignIn("a@x.io", "p")],
  ["auth.signOut", (a) => new AuthRepository(a).signOut()],
  ["auth.appSignIn", (a) => new AuthRepository(a).appSignIn("pm_x", "a@x.io", "p")],
  ["health.version", (a) => new HealthRepository(a).version()],
  ["admin.me", (a) => new AdminRepository(a).me()],
  ["admin.list", (a) => new AdminRepository(a).list()],
  ["admin.add", (a) => new AdminRepository(a).add({ name: "n", email: "a@x.io", role: "admin", ownerPasscode: "p" })],
  ["admin.sendPasscode", (a) => new AdminRepository(a).sendPasscode("id1")],
  ["admin.remove", (a) => new AdminRepository(a).remove("id1", "p")],
  ["app.list", (a) => new AppRepository(a).list()],
  ["app.options", (a) => new AppRepository(a).options()],
  ["app.create", (a) => new AppRepository(a).create({ name: "n", platforms: ["Web"], redirectUri: "https://x.io/cb", scopes: ["profile"] })],
  ["app.setEnabled", (a) => new AppRepository(a).setEnabled("id1", false)],
  ["app.remove", (a) => new AppRepository(a).remove("id1")],
  ["app.rotateSecret", (a) => new AppRepository(a).rotateSecret("id1")],
  ["user.list", (a) => new UserRepository(a).list("active", "mai")],
  ["user.create", (a) => new UserRepository(a).create({ name: "n", email: "a@x.io", appIds: ["app1"], sendToken: false })],
  ["user.generateToken", (a) => new UserRepository(a).generateToken("id1", "1h")],
  ["user.revokeToken", (a) => new UserRepository(a).revokeToken("id1")],
  ["user.sendToken", (a) => new UserRepository(a).sendToken("id1", "email")],
  ["user.tokenLog", (a) => new UserRepository(a).tokenLog()],
  ["settings.get", (a) => new SettingsRepository(a).get()],
  ["settings.saveTokens", (a) => new SettingsRepository(a).saveTokens("1h")],
  ["settings.saveAutoBlock", (a) => new SettingsRepository(a).saveAutoBlock({ attempts: 5, window: 15, block: 15, escalate: true })],
  ["settings.saveSession", (a) => new SettingsRepository(a).saveSession("30m")],
  ["settings.newAdminPasscode", (a) => new SettingsRepository(a).newAdminPasscode()],
  ["ip.list", (a) => new IpRepository(a).list("blocked")],
  ["ip.trust", (a) => new IpRepository(a).trust("203.0.113.7", "Office")],
  ["ip.untrust", (a) => new IpRepository(a).untrust("203.0.113.7")],
  ["ip.block", (a) => new IpRepository(a).block("203.0.113.7")],
  ["ip.unblock", (a) => new IpRepository(a).unblock("203.0.113.7")],
];

/** Path with real ids put back to the Swagger's `:param` form */
const norm = (path: string) => path.replace(/^\/admin\/admins\/id1/, "/admin/admins/:id").replace(/^\/admin\/apps\/id1/, "/admin/apps/:id").replace(/^\/admin\/users\/id1/, "/admin/users/:id").replace(/^\/admin\/security\/ips\/203\.0\.113\.7/, "/admin/security/ips/:ip");

describe("repositories match the API's Swagger snapshot", () => {
  it.each(CALLS)("%s", async (_name, fn) => {
    const { api, calls } = recorder();
    await run(() => fn(api));
    expect(calls).toHaveLength(1);
    const { method, path, body, params } = calls[0];
    const key = `${method} ${norm(path)}`;
    const op = ops[key];
    expect(op, `${key} is not in the Swagger snapshot`).toBeDefined();
    const sent = Object.keys(body ?? {});
    expect(sent.filter((f) => !op.body.includes(f)), `${key} sends fields Swagger does not list`).toEqual([]);
    expect(op.required.filter((f) => !sent.includes(f)), `${key} leaves out required fields`).toEqual([]);
    const query = Object.entries(params ?? {}).filter(([, v]) => v !== undefined && v !== "").map(([k]) => k);
    expect(query.filter((q) => !op.query.includes(q)), `${key} sends query names Swagger does not list`).toEqual([]);
  });

  it("every Swagger operation the admin uses is called by some repository", () => {
    const covered = new Set<string>();
    // Recorded in a second pass so the test above stays one call per method
    return Promise.all(CALLS.map(async ([, fn]) => {
      const { api, calls } = recorder();
      await run(() => fn(api));
      covered.add(`${calls[0].method} ${norm(calls[0].path)}`);
    })).then(() => {
      const unused = Object.keys(ops).filter((k) => !covered.has(k));
      expect(unused, "Swagger operations no repository calls").toEqual([]);
    });
  });
});
