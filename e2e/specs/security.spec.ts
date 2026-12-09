// Capability: ip-blocking. IP list, filters, trust, block, unblock.
import { expect, test } from "../support/test";

test("lists IPs with status and the rules banner", async ({ page }) => {
  await page.goto("/security");
  await expect(page.getByRole("row", { name: /203\.0\.113\.42/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /198\.51\.100\.23/ }).getByText("Home network")).toBeVisible();
  await expect(page.getByRole("link", { name: /Edit rules/ })).toHaveAttribute("href", "/settings#security");
});

test("filters ask the API", async ({ page, api }) => {
  await page.goto("/security");
  await page.getByRole("group", { name: /Filter/ }).getByRole("button", { name: /Trusted/ }).click();
  await expect(page.getByRole("row", { name: /198\.51\.100\.23/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /203\.0\.113\.42/ })).toHaveCount(0);
  expect(api.requests.some((r) => r.query.filter === "trusted")).toBe(true);
});

test("unblocks a blocked IP with a toast", async ({ page }) => {
  await page.goto("/security");
  await page.getByRole("button", { name: "Unblock 203.0.113.42" }).click();
  await expect(page.getByText("203.0.113.42 unblocked.")).toBeVisible();
});

test("blocks permanently only after a confirm", async ({ page, api }) => {
  await page.goto("/security");
  await page.getByRole("button", { name: "Block permanently 203.0.113.42" }).click();
  const confirm = page.getByRole("alertdialog", { name: "Block 203.0.113.42 permanently?" });
  await confirm.getByRole("button", { name: "Cancel" }).click();
  expect(api.matching(/POST .*block/)).toHaveLength(0);
  await page.getByRole("button", { name: "Block permanently 203.0.113.42" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Block permanently" }).click();
  await expect(page.getByText("203.0.113.42 is blocked permanently.")).toBeVisible();
});

test("trusts an IP, rejecting a bad address first", async ({ page, api }) => {
  await page.goto("/security");
  await page.getByRole("button", { name: "Trust an IP" }).click();
  const dialog = page.getByRole("dialog", { name: "Trust an IP" });
  await dialog.getByLabel("IP address").fill("999.1.1.1");
  await dialog.getByRole("button", { name: "Trust IP" }).click();
  await expect(dialog.getByRole("alert")).toBeVisible();
  expect(api.sent("POST", "/admin/security/ips/trust")).toHaveLength(0);
  await dialog.getByLabel("IP address").fill("203.0.113.7");
  await dialog.getByLabel("Note").fill("Office");
  await dialog.getByRole("button", { name: "Trust IP" }).click();
  await expect(page.getByRole("row", { name: /203\.0\.113\.7/ })).toBeVisible();
});
