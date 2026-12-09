// Capability: client-apps. List, add, secret once, switch, rotate, remove.
import { expect, test } from "../support/test";

test("lists the apps with client ID, redirect and scopes", async ({ page }) => {
  await page.goto("/apps");
  const card = page.getByRole("article", { name: "Lexigram990" });
  await expect(card.getByText("pm_lexigram990_2c8e04")).toBeVisible();
  await expect(card.getByText("https://lexigram990.com/auth/callback")).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(3);
});

test("the platform picker: default Web, All platforms, none picked, and the first pick is sent", async ({ page, api }) => {
  await page.goto("/apps");
  await expect(page.getByRole("article", { name: "Dicto." }).getByText("macOS app", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Add app" }).first().click();
  const dialog = page.getByRole("dialog", { name: "Add app" });
  const group = dialog.getByRole("group", { name: "Platforms" });
  await expect(dialog.getByText("Pick one or more")).toBeVisible();
  await expect(group.getByRole("button", { name: "Web" })).toHaveAttribute("aria-pressed", "true");
  await expect(group.getByRole("button", { name: "All platforms" })).toHaveAttribute("aria-pressed", "false");
  await group.getByRole("button", { name: "All platforms" }).click();
  for (const p of ["macOS app", "Web", "iOS", "Android"]) await expect(group.getByRole("button", { name: p })).toHaveAttribute("aria-pressed", "true");
  await group.getByRole("button", { name: "All platforms" }).click();
  for (const p of ["macOS app", "Web", "iOS", "Android"]) await expect(group.getByRole("button", { name: p })).toHaveAttribute("aria-pressed", "false");

  await dialog.getByLabel("App name").fill("Quizly");
  await dialog.getByLabel("Redirect address").fill("quizly://auth");
  await dialog.getByRole("button", { name: "Add app" }).click();
  await expect(dialog.getByRole("alert")).toHaveText("Pick at least one platform.");
  expect(api.sent("POST", "/admin/apps")).toHaveLength(0);

  await group.getByRole("button", { name: "Web" }).click();
  await group.getByRole("button", { name: "macOS app" }).click();
  await dialog.getByRole("button", { name: "Add app" }).click();
  // Blocked on API: one platform is stored, so the first in the design's order is sent
  expect((api.sent("POST", "/admin/apps")[0].json as { platform: string }).platform).toBe("macOS app");
  await expect(page.getByRole("dialog", { name: /secret/i })).toBeVisible();
});

test("adds an app and shows its secret once", async ({ page, api }) => {
  await page.goto("/apps");
  await page.getByRole("button", { name: "Add app" }).first().click();
  const dialog = page.getByRole("dialog", { name: "Add app" });
  await dialog.getByLabel("App name").fill("Quizly");
  await dialog.getByLabel("Redirect address").fill("quizly://auth");
  await dialog.getByRole("button", { name: "Add app" }).click();
  const secret = page.getByRole("dialog", { name: /secret/i });
  await expect(secret).toBeVisible();
  await expect(secret.getByText("pm_sk_0123456789abcdef0123456789abcdef")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(secret).toBeVisible();
  await secret.getByRole("button", { name: /saved it/i }).click();
  await expect(page.getByRole("article", { name: "Quizly" })).toBeVisible();
  // The secret is never in storage
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));
  expect(stored).not.toContain("pm_sk_");
  expect(api.sent("POST", "/admin/apps")).toHaveLength(1);
});

test("a duplicate name stays in the form with the API's message", async ({ page }) => {
  await page.goto("/apps");
  await page.getByRole("button", { name: "Add app" }).first().click();
  const dialog = page.getByRole("dialog", { name: "Add app" });
  await dialog.getByLabel("App name").fill("Dicto.");
  await dialog.getByLabel("Redirect address").fill("https://dicto.app/cb");
  await dialog.getByRole("button", { name: "Add app" }).click();
  await expect(dialog.getByRole("alert")).toHaveText("An app with this name already exists.");
});

test("turning sign-in off asks first; keeping it on sends nothing", async ({ page, api }) => {
  await page.goto("/apps");
  const sw = page.getByRole("button", { name: "Sign-in with Passmoji for PicLingo" });
  await sw.click();
  const confirm = page.getByRole("alertdialog", { name: "Turn off sign-in for PicLingo?" });
  await confirm.getByRole("button", { name: "Keep on" }).click();
  expect(api.matching(/PATCH/)).toHaveLength(0);
  await sw.click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Turn off" }).click();
  await expect(sw).toHaveAttribute("aria-pressed", "false");
  expect(api.sent("PATCH", "/admin/apps/app3")[0].json).toEqual({ enabled: false });
});

test("a new secret is confirmed, then shown once", async ({ page }) => {
  await page.goto("/apps");
  await page.getByRole("article", { name: "Dicto." }).getByRole("button", { name: "New secret" }).click();
  await page.getByRole("dialog", { name: "Make a new secret for Dicto.?" }).getByRole("button", { name: "Make new secret" }).click();
  await expect(page.getByText("pm_sk_fedcba9876543210fedcba9876543210")).toBeVisible();
});

test("removing an app asks first", async ({ page }) => {
  await page.goto("/apps");
  await page.getByRole("article", { name: "PicLingo" }).getByRole("button", { name: "Remove" }).click();
  await page.getByRole("alertdialog", { name: "Remove PicLingo?" }).getByRole("button", { name: "Remove app" }).click();
  await expect(page.getByRole("article", { name: "PicLingo" })).toHaveCount(0);
});
