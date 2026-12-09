import type { BrowserContext } from "@playwright/test";

/** Same key as `AppStorageKeys.SESSION` */
export const SESSION_KEY = "passmoji.session";

/** "owner" and "admin" start signed in with that role (GET /admin/me answers it); "none" starts signed out */
export type SessionKind = "owner" | "admin" | "none";

/** The token is fake and valid in shape only; nothing real is ever stored in a test */
export async function seedSession(context: BrowserContext, kind: SessionKind): Promise<void> {
  if (kind === "none") return;
  const value = JSON.stringify({ accessToken: "e2e-access-token", expiresAt: Date.now() + 12 * 3600_000 });
  // Written once per tab (a flag guards it), so signing out and reloading stays signed out
  await context.addInitScript(
    ({ key, value }) => {
      if (window.sessionStorage.getItem("e2e.seeded")) return;
      window.sessionStorage.setItem("e2e.seeded", "1");
      window.sessionStorage.setItem(key, value);
    },
    { key: SESSION_KEY, value },
  );
}
