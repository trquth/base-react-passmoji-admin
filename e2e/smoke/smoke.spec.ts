import { expect, test, type Request } from "@playwright/test";

// Read-only run against a real, demo-seeded API: `E2E_API_URL=… E2E_ADMIN_EMAIL=… E2E_ADMIN_PASSCODE=… pnpm e2e:smoke`.
// It never adds, revokes, blocks or saves. Never run in CI: the passcode stays on the machine running it.

const API_URL = process.env.E2E_API_URL;
const EMAIL = process.env.E2E_ADMIN_EMAIL;
const PASSCODE = process.env.E2E_ADMIN_PASSCODE;
const missing = [!API_URL && "E2E_API_URL", !EMAIL && "E2E_ADMIN_EMAIL", !PASSCODE && "E2E_ADMIN_PASSCODE"].filter(Boolean);

/** Calls that change data: anything but GET, except signing in and out */
const ALLOWED_WRITES = ["/auth/admin/signin", "/auth/signout"];

test.skip(missing.length > 0, `Set ${missing.join(", ")} to run the smoke test against a real API`);

test("signs in, reads every page, and signs out without changing anything", async ({ page }) => {
  const writes: string[] = [];
  page.on("request", (req: Request) => {
    const url = new URL(req.url());
    if (!url.pathname.startsWith("/api/") || req.method() === "GET" || req.method() === "OPTIONS") return;
    const path = url.pathname.replace("/api", "");
    if (!ALLOWED_WRITES.includes(path)) writes.push(`${req.method()} ${path}`);
  });

  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL!);
  await page.locator("#login-passcode").fill(PASSCODE!);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Users", level: 1 })).toBeVisible({ timeout: 20_000 });

  // Users: the filters and the search ask the API
  const filter = page.getByRole("group", { name: "Filter by token" });
  await filter.getByRole("button", { name: /No token/ }).click();
  await filter.getByRole("button", { name: /All/ }).click();
  await page.getByRole("searchbox", { name: "Search users" }).fill("a");
  await page.getByRole("searchbox", { name: "Search users" }).clear();

  const nav = page.getByRole("navigation", { name: "Admin sections" });
  for (const [link, heading] of [["Apps", "Supported apps"], ["Security", "Security"], ["Settings", "Settings"]] as const) {
    await nav.getByRole("link", { name: link }).click();
    await expect(page.getByRole("heading", { name: heading, level: 1 })).toBeVisible();
  }

  // Security filters (we are on Settings; go back for them)
  await nav.getByRole("link", { name: "Security" }).click();
  await page.getByRole("group", { name: /Filter/ }).getByRole("button", { name: /Blocked/ }).click();
  await expect(page.getByRole("heading", { name: "Security", level: 1 })).toBeVisible();

  // Settings: the lists load, and the two secret-making flows are opened but never confirmed
  await nav.getByRole("link", { name: "Settings" }).click();
  await expect(page.getByRole("row", { name: /Owner/ }).first()).toBeVisible();
  await page.getByRole("button", { name: "Make a new admin passcode" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "Add admin" }).click();
  await page.getByRole("dialog", { name: "Add admin" }).getByRole("button", { name: "Cancel" }).click();

  await page.getByRole("button", { name: "Sign out" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect(writes, "The smoke run must not change data").toEqual([]);
});
