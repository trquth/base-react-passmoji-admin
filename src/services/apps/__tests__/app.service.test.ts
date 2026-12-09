import { describe, expect, it } from "vitest";
import { AppService, UNSAFE_REDIRECT } from "../app.service";

describe("AppService", () => {
  it.each(["https://lexigram990.com/cb", "dicto://auth/callback", "piclingo://x"])("accepts %s", (u) => expect(AppService.validateRedirect(u)).toBeNull());
  it.each(["http://lexigram990.com/cb", "javascript://x", "file:///etc/passwd", "data://x", "lexigram", "https://", ""])("refuses %s", (u) => expect(AppService.validateRedirect(u)).toBe(UNSAFE_REDIRECT));
  it("checks in the design's order", () => {
    expect(AppService.validateNewApp({ name: " ", redirectUri: "x", platforms: [], scopes: [] })).toBe("Enter the app name.");
    expect(AppService.validateNewApp({ name: "A", redirectUri: "http://a.b", platforms: [], scopes: [] })).toBe(UNSAFE_REDIRECT);
    expect(AppService.validateNewApp({ name: "A", redirectUri: "https://a.b", platforms: [], scopes: [] })).toBe("Pick at least one platform.");
    expect(AppService.validateNewApp({ name: "A", redirectUri: "https://a.b", platforms: ["Web"], scopes: [] })).toBe("Pick at least one thing the app can read.");
    expect(AppService.validateNewApp({ name: "A", redirectUri: "https://a.b", platforms: ["Web"], scopes: ["email"] })).toBeNull();
  });
  it("sums up the apps", () => {
    const app = (enabled: boolean) => ({ enabled }) as never;
    expect(AppService.summary([app(true), app(true), app(false)])).toBe("3 apps · sign-in on for 2, off for 1");
    expect(AppService.summary([app(true)])).toBe("1 app · sign-in on for 1, off for 0");
  });
});
