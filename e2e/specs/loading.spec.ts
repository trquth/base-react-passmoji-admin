// Capability: feedback-ui. Slow requests, cancel, toasts, modal focus.
import { expect, test } from "../support/test";

test("a slow save turns slow after 8 s and can be cancelled", async ({ page, api }) => {
  test.setTimeout(45_000);
  await page.goto("/settings");
  api.on("PUT /admin/settings/tokens", { json: { success: true, data: {} }, delay: 20_000 });
  await page.locator("#tokens").getByLabel("Token lifetime").selectOption("15m");
  await page.locator("#tokens").getByRole("button", { name: "Save" }).click();
  const loading = page.getByRole("dialog", { name: "Saving token settings…" });
  await expect(loading).toBeVisible();
  await expect(loading.getByText(/taking longer/i)).toBeVisible({ timeout: 12_000 });
  await loading.getByRole("button", { name: "Cancel" }).click();
  await expect(loading).toHaveCount(0);
});

test("a modal closes on Escape and returns focus to the button that opened it", async ({ page }) => {
  await page.goto("/users");
  const open = page.getByRole("button", { name: "Add user" });
  await open.click();
  await expect(page.getByRole("dialog", { name: "Add user" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(open).toBeFocused();
});

test("clicking the scrim never closes a modal", async ({ page }) => {
  await page.goto("/users");
  await page.getByRole("button", { name: "Add user" }).click();
  await page.mouse.click(5, 5);
  await expect(page.getByRole("dialog", { name: "Add user" })).toBeVisible();
});
