// Capabilities: admin-settings and admin-accounts.
import { expect, test } from "../support/test";

test("each card saves on its own and only when changed", async ({ page, api }) => {
  await page.goto("/settings");
  const tokens = page.locator("#tokens");
  await expect(tokens.getByRole("button", { name: "Save" })).toBeDisabled();
  await tokens.getByLabel("Token lifetime").selectOption("24h");
  await tokens.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Token settings saved.")).toBeVisible();
  expect(api.sent("PUT", "/admin/settings/tokens")[0].json).toEqual({ lifetime: "24h" });
  expect(api.sent("PUT", "/admin/settings/auto-block")).toHaveLength(0);
});

test("auto-block rules save", async ({ page, api }) => {
  await page.goto("/settings#security");
  const card = page.locator("#security");
  await card.getByLabel("Block after").selectOption("10");
  await card.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Auto-block rules saved.")).toBeVisible();
  expect((api.sent("PUT", "/admin/settings/auto-block")[0].json as { attempts: number }).attempts).toBe(10);
});

test("a new admin passcode is confirmed, shown once, and never stored", async ({ page }) => {
  await page.goto("/settings");
  await page.getByRole("button", { name: "Make a new admin passcode" }).click();
  await page.getByRole("alertdialog", { name: "Make a new admin passcode?" }).getByRole("button", { name: "Make new passcode" }).click();
  const dialog = page.getByRole("dialog", { name: "Your new admin passcode" });
  await expect(dialog.getByRole("group", { name: "Passcode, 20 emojis" }).locator("span")).toHaveCount(20);
  await expect(dialog.getByRole("button", { name: "Close" })).toHaveCount(0);
  await dialog.getByRole("button", { name: /saved it/i }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("a settings load failure shows Retry", async ({ page, api }) => {
  api.once("GET /admin/settings", { status: 500, json: { success: false, error: { code: "INTERNAL", message: "Something went wrong." } } });
  await page.goto("/settings");
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.locator("#tokens")).toBeVisible();
});

test("adds an admin in three steps and sends the passcode by email", async ({ page, api }) => {
  await page.goto("/settings");
  await page.getByRole("button", { name: "Add admin" }).click();
  const d1 = page.getByRole("dialog", { name: "Add admin" });
  await d1.getByRole("button", { name: "Continue" }).click();
  await expect(d1.getByRole("alert")).toHaveText("Enter a name.");
  await d1.getByLabel("Full name").fill("Bao Ngo");
  await d1.getByLabel("Email").fill("mai.do@example.com");
  await d1.getByRole("button", { name: "Continue" }).click();
  await expect(d1.getByRole("alert")).toHaveText("This email is already an admin.");
  await d1.getByLabel("Email").fill("bao.ngo@example.com");
  await d1.getByRole("button", { name: "Continue" }).click();

  const d2 = page.getByRole("dialog", { name: /Make Bao Ngo an admin\?/ });
  await d2.getByLabel("Your passcode").fill("wrong");
  await d2.getByRole("button", { name: "Add admin" }).click();
  await expect(d2.getByRole("alert")).toContainText("That passcode is not right. 4 attempts left");
  await expect(d2.getByLabel("Your passcode")).toHaveValue("");
  await d2.getByLabel("Your passcode").fill("owner-passcode");
  await d2.getByRole("button", { name: "Add admin" }).click();

  const d3 = page.getByRole("dialog", { name: "Admin passcode for Bao Ngo" });
  await expect(d3.getByRole("group", { name: "Passcode, 20 emojis" }).locator("span")).toHaveCount(20);
  await d3.getByRole("button", { name: "Send by email" }).click();
  await expect(page.getByText("Passcode sent to bao.ngo@example.com.")).toBeVisible();
  await expect(page.getByRole("row", { name: /Bao Ngo/ })).toBeVisible();
  expect(api.sent("POST", "/admin/admins")).toHaveLength(2);
});

test("removes an admin after the owner's passcode; you cannot remove yourself", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.getByRole("row", { name: /Linh Tran/ }).getByText("Can’t remove yourself")).toBeVisible();
  await page.getByRole("button", { name: "Remove Mai Do as admin" }).click();
  const confirm = page.getByRole("alertdialog", { name: "Remove Mai Do as admin?" });
  await confirm.getByLabel("Your passcode").fill("owner-passcode");
  await confirm.getByRole("button", { name: "Remove admin" }).click();
  await expect(page.getByText("Mai Do is no longer an admin.")).toBeVisible();
  await expect(page.getByRole("row", { name: /Mai Do/ })).toHaveCount(0);
});
