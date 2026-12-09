import { describe, expect, it, vi } from "vitest";
import { UserService } from "../user.service";
import type { IAppRepository, IUserRepository } from "~/repositories/types/repositories";

const NOW = Date.UTC(2026, 11, 9, 10, 0, 0);
const at = (min: number) => new Date(NOW + min * 60_000);

describe("UserService rules", () => {
  it("checks in the design's order", () => {
    expect(UserService.validateNewUser({ name: " ", email: "x", appIds: [] })).toBe("Enter a name.");
    expect(UserService.validateNewUser({ name: "A", email: "bao.ngo@example", appIds: [] })).toBe("Enter a valid email address.");
    expect(UserService.validateNewUser({ name: "A", email: "a@b.co", appIds: [] })).toBe("Pick at least one app.");
    expect(UserService.validateNewUser({ name: "A", email: "a@b.co", appIds: ["1"] })).toBeNull();
  });
  it("writes the expiry", () => {
    expect(UserService.expiryText(at(42), NOW)).toBe("in 42 min");
    expect(UserService.expiryText(at(120), NOW)).toBe("in 2 h");
    expect(UserService.expiryText(null, NOW)).toBe("—");
  });
  it("rounds the lifetime to the nearest option", () => {
    expect(UserService.lifetimeLabel(at(59), NOW)).toBe("1 hour");
    expect(UserService.lifetimeLabel(at(1439), NOW)).toBe("24 hours");
    expect(UserService.lifetimeLabel(at(14), NOW)).toBe("15 minutes");
  });
  it("shows Hidden for an Admin role with an active token", () => {
    const u = { id: "1", state: "active" } as never;
    expect(UserService.maskedFor(u, new Map([["1", "🚀🍉🔑 •••"]]), true)).toBe("Hidden");
    expect(UserService.maskedFor(u, new Map([["1", "🚀🍉🔑 •••"]]), false)).toBe("🚀🍉🔑 •••");
    expect(UserService.maskedFor(u, new Map(), false)).toBe("Hidden");
  });
});

describe("UserService.addUser", () => {
  const user = { id: "u1" } as never;
  it("never sends sendToken and makes the token in a second call", async () => {
    const repo = { create: vi.fn(async () => ({ user })), generateToken: vi.fn(async () => ({ token: ["a"], expiresAt: at(60), replaced: false })) } as unknown as IUserRepository;
    const r = await new UserService(repo, {} as IAppRepository).addUser({ name: "A", email: "a@b.co", appIds: ["1"], sendToken: true });
    expect(repo.create).toHaveBeenCalledWith(expect.objectContaining({ sendToken: false }), expect.anything());
    expect(r.token?.token).toEqual(["a"]);
  });
  it("keeps the user when the token step fails", async () => {
    const repo = { create: vi.fn(async () => ({ user })), generateToken: vi.fn(async () => { throw { success: false, code: "INTERNAL_ERROR", message: "Something went wrong." }; }) } as unknown as IUserRepository;
    const r = await new UserService(repo, {} as IAppRepository).addUser({ name: "A", email: "a@b.co", appIds: ["1"], sendToken: true });
    expect(r.user).toBe(user);
    expect(r.tokenError).toBe("Something went wrong.");
  });
  it("makes no token when it was not asked for", async () => {
    const repo = { create: vi.fn(async () => ({ user })), generateToken: vi.fn() } as unknown as IUserRepository;
    await new UserService(repo, {} as IAppRepository).addUser({ name: "A", email: "a@b.co", appIds: ["1"], sendToken: false });
    expect(repo.generateToken).not.toHaveBeenCalled();
  });
});
