import { describe, expect, it, vi } from "vitest";
import { AuthService } from "../auth.service";
import type { IAdminRepository, IAuthRepository, ISessionRepository } from "~/repositories/types/repositories";

const admin = { id: "1", name: "A", email: "a@x.io", role: "owner" as const };
function make(over: Partial<IAuthRepository> = {}) {
  const session: ISessionRepository = { load: vi.fn(() => null), save: vi.fn(), clear: vi.fn() };
  const auth: IAuthRepository = {
    adminSignIn: vi.fn(async () => ({ session: { accessToken: "t", expiresAt: 9 }, admin })),
    signOut: vi.fn(async () => undefined),
    appSignIn: vi.fn(async () => ({ redirectUri: "dicto://cb", message: "ok" })),
    ...over,
  };
  return { svc: new AuthService(auth, session, {} as IAdminRepository), auth, session };
}
const apiError = (code: string, extra = {}) => ({ success: false as const, code, message: "m", ...extra });

describe("AuthService", () => {
  it("needs a full email and a passcode", () => {
    expect(AuthService.canSubmit("a@x.io", "🍎")).toBe(true);
    expect(AuthService.canSubmit("a@", "🍎")).toBe(false);
    expect(AuthService.canSubmit("a@x.io", "  ")).toBe(false);
  });
  it("strips spaces and VS16 from the passcode it sends", async () => {
    const { svc, auth } = make();
    await svc.signInAdmin(" a@x.io ", "🍎 🍌️");
    expect(auth.adminSignIn).toHaveBeenCalledWith("a@x.io", "🍎🍌");
  });
  it("keeps the session and returns the admin", async () => {
    const { svc, session } = make();
    expect(await svc.signInAdmin("a@x.io", "🍎")).toEqual({ ok: true, admin });
    expect(session.save).toHaveBeenCalledWith({ accessToken: "t", expiresAt: 9 });
  });
  it.each([
    ["INVALID_CREDENTIALS", { attemptsLeft: 2 }, { kind: "wrong", message: "m", attemptsLeft: 2 }],
    ["TOO_MANY_ATTEMPTS", { retryAfterSeconds: 700 }, { kind: "paused", message: "m", retryAfterSeconds: 700 }],
    ["TOO_MANY_ATTEMPTS", {}, { kind: "paused", message: "m", retryAfterSeconds: null }],
    ["FORBIDDEN", {}, { kind: "off", message: "m" }],
    ["NETWORK", {}, { kind: "error", message: "m" }],
  ])("maps %s", async (code, extra, expected) => {
    const { svc } = make({ adminSignIn: vi.fn(async () => { throw apiError(code, extra); }) });
    expect(await svc.signInAdmin("a@x.io", "🍎")).toEqual({ ok: false, failure: expected });
  });
  it("signs out on this device even when the API is down", async () => {
    const { svc, session } = make({ signOut: vi.fn(async () => { throw apiError("NETWORK"); }) });
    await svc.signOut();
    expect(session.clear).toHaveBeenCalled();
  });
});
