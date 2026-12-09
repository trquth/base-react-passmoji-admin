// Capability: app-shell. Sidebar, role nav, sign out, not found.
import { expect, test } from "../support/test";

test("the Owner sees every section, with Users current", async ({ page }, info) => {
  await page.goto("/users");
  const nav = page.getByRole("navigation", { name: "Admin sections" });
  await expect(nav.getByRole("link")).toHaveText(["Users", "Apps", "Security", "Settings"]);
  await expect(nav.getByRole("link", { name: "Users" })).toHaveAttribute("aria-current", "page");
  // The version line is left out on the phone bar
  if (info.project.name === "desktop") await expect(page.getByText("Passmoji v0.3.0")).toBeVisible();
  if (info.project.name === "desktop") await expect(page.getByText("Linh Tran").first()).toBeVisible();
});

test("/ goes to Users", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/users$/);
});

test("an unknown path shows not found inside the shell", async ({ page }) => {
  await page.goto("/reports");
  await expect(page.getByRole("heading", { name: /page not found/i }).or(page.getByText("Page not found"))).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Admin sections" })).toBeVisible();
});

test.describe("Admin role", () => {
  test.use({ sessionKind: "admin" });

  test("sees only Users and cannot open Apps", async ({ page, api }) => {
    await page.goto("/users");
    const nav = page.getByRole("navigation", { name: "Admin sections" });
    await expect(nav.getByRole("link")).toHaveText(["Users"]);
    await page.goto("/apps");
    await expect(page.getByText("You can't open this page")).toBeVisible();
    await expect(page.getByText("Only an owner can manage apps, security and settings.")).toBeVisible();
    expect(api.sent("GET", "/admin/apps")).toHaveLength(0);
  });
});

test("sign out confirms, then lands on sign-in with a toast", async ({ page, api }) => {
  await page.goto("/users");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("dialog", { name: "Sign out of Passmoji Admin?" })).toBeVisible();
  await page.getByRole("button", { name: "Stay signed in" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByText("You've signed out.")).toBeVisible();
  expect(api.sent("POST", "/auth/signout")).toHaveLength(1);
});
