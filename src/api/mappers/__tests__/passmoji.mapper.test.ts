import { describe, expect, it } from "vitest";
import { EMOJI_SET } from "~/utils/emoji-code.util";
import { adminAccountToModelMapper, adminPasscodeToCodeMapper, createdAdminToModelMapper, adminSignInToResultMapper, createdAppToModelMapper, ipListToModelMapper, userDtoToModelMapper } from "../passmoji.mapper";

describe("mappers", () => {
  it("makes a session that lasts expiresIn seconds from now", () => {
    const r = adminSignInToResultMapper({ accessToken: "a", expiresIn: 43200, admin: { id: "1", name: "A", email: "a@x.io", role: "owner" } }, 1000);
    expect(r.session).toEqual({ accessToken: "a", expiresAt: 1000 + 43_200_000 });
    expect(r.admin.role).toBe("owner");
  });
  it("turns user dates into Date or null", () => {
    expect(userDtoToModelMapper({ id: "1", name: "n", email: "e", appIds: [], state: "none", expiresAt: null, soon: false }).expiresAt).toBeNull();
    expect(userDtoToModelMapper({ id: "1", name: "n", email: "e", appIds: [], state: "active", expiresAt: "2026-01-01T00:00:00.000Z", soon: true }).expiresAt).toBeInstanceOf(Date);
  });
  it("separates the one-time secret from the app", () => {
    const r = createdAppToModelMapper({ id: "1", name: "n", platform: "Web", clientId: "pm_n_abc123", redirectUri: "https://x", scopes: ["profile"], enabled: true, createdAt: "2026-01-01T00:00:00Z", secret: "pm_sk_x" });
    expect(r.secret).toBe("pm_sk_x");
    expect(r.app).not.toHaveProperty("secret");
  });
  it("turns an admin passcode string into 20 cells, and a created admin without sign-in data", () => {
    const passcode = EMOJI_SET.slice(0, 20).join("");
    const r = createdAdminToModelMapper({ admin: { id: "2", name: "Bao", email: "b@x.io", role: "admin" }, passcode });
    expect(r.passcode).toEqual(EMOJI_SET.slice(0, 20));
    expect(r.admin).toMatchObject({ lastSignInAt: null, you: false });
    expect(adminPasscodeToCodeMapper(passcode)).toHaveLength(20);
  });
  it("wraps the API's single platform in a list", () => {
    const r = createdAppToModelMapper({ id: "1", name: "n", platform: "iOS", clientId: "pm_n_abc123", redirectUri: "https://x", scopes: ["profile"], enabled: true, createdAt: "2026-01-01T00:00:00Z", secret: "s" });
    expect(r.app.platforms).toEqual(["iOS"]);
  });
  it("maps IP rows and counts", () => {
    const r = ipListToModelMapper({ items: [{ ip: "1.2.3.4", state: "watch", fails: 1, limit: 5, lastAttemptAt: null, apps: [], note: "", blockedUntil: null }], counts: { all: 1, blocked: 0, watch: 1, trusted: 0 } });
    expect(r.items[0].lastAttemptAt).toBeNull();
    expect(r.counts.watch).toBe(1);
  });
  it("maps the signed-in admin row", () => {
    expect(adminAccountToModelMapper({ id: "1", name: "n", email: "e", role: "admin", lastSignInAt: null, you: true }).you).toBe(true);
  });
});
