import { describe, expect, it } from "vitest";
import { AdminService } from "../admin.service";
import { lastSignInText } from "~/utils/admin-view.util";

const NOW = Date.UTC(2026, 11, 9);
const existing = [{ email: "Mai.Do@example.com" }] as never;

describe("AdminService", () => {
  it("checks in the design's order", () => {
    expect(AdminService.validateNewAdmin({ name: " ", email: "x" }, existing)).toBe("Enter a name.");
    expect(AdminService.validateNewAdmin({ name: "A", email: "bao@" }, existing)).toBe("Enter a valid email address.");
    expect(AdminService.validateNewAdmin({ name: "A", email: "mai.do@example.com" }, existing)).toBe("This email is already an admin.");
    expect(AdminService.validateNewAdmin({ name: "A", email: "bao@example.com" }, existing)).toBeNull();
  });
  it("words the last sign-in", () => {
    expect(lastSignInText(new Date(NOW - 10_000), NOW)).toBe("Now");
    expect(lastSignInText(new Date(NOW - 2 * 86_400_000), NOW)).toBe("2 days ago");
    expect(lastSignInText(null, NOW)).toBe("Never");
  });
});
