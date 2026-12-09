import { describe, expect, it } from "vitest";
import { LoginViewUtil as L } from "../login-view.util";

describe("LoginViewUtil", () => {
  it("reads the app from the URL", () => {
    expect(L.appFromSearch("?app=pm_x_1")).toBe("pm_x_1");
    expect(L.appFromSearch("")).toBeNull();
    expect(L.appFromSearch("?app=")).toBeNull();
  });
  it("validates emails", () => {
    expect(L.isEmail("linh@")).toBe(false);
    expect(L.isEmail(" linh@example.com ")).toBe(true);
  });
  it("rounds the wait up", () => {
    expect(L.waitText(700)).toBe("12 minutes");
    expect(L.waitText(30)).toBe("1 minute");
    expect(L.waitText(3600)).toBe("1 hour");
    expect(L.waitText(3601)).toBe("2 hours");
  });
  it("writes the wrong-passcode alert", () => {
    expect(L.wrongPasscode({ kind: "wrong", message: "No.", attemptsLeft: 2 })).toBe("No. 2 attempts left before sign-in is paused.");
    expect(L.wrongPasscode({ kind: "wrong", message: "No.", attemptsLeft: 1 })).toBe("No. 1 attempt left before sign-in is paused.");
    expect(L.wrongPasscode({ kind: "wrong", message: "No." })).toBe("No.");
  });
  it("leaves the wait out of a permanent block", () => {
    expect(L.pausedBody(null)).not.toMatch(/Try again/);
    expect(L.pausedBody(700)).toMatch(/Try again in 12 minutes\./);
  });
});
