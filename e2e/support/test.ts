import { test as base, expect } from "@playwright/test";
import { defaultHandlers } from "../fixtures/defaults";
import { MockApi } from "./mock-api";
import { seedSession, type SessionKind } from "./session";

interface Fixtures {
  /** The mocked API for this test: override with `api.on` / `api.fail`, assert with `api.requests` */
  api: MockApi;
  /** How the test starts: signed in as the Owner (default), as the Admin role, or signed out */
  sessionKind: SessionKind;
}

/** Playwright's `test` with the mocked API attached to every page and the admin signed in */
export const test = base.extend<Fixtures>({
  sessionKind: ["owner", { option: true }],
  api: async ({ context, sessionKind }, use, testInfo) => {
    const api = new MockApi(defaultHandlers(sessionKind === "admin" ? "admin" : "owner"));
    await seedSession(context, sessionKind);
    await context.route("http://api.e2e.test/**", (route) => api.handleRoute(route));
    await use(api);
    expect(api.unhandled, `Requests with no mock in "${testInfo.title}"`).toEqual([]);
  },
  page: async ({ page, api }, use) => {
    void api;
    await use(page);
  },
});

export { expect };
