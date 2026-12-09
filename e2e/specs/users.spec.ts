// Capability: user-tokens. List, search and filter, add, generate, send, revoke.
import { expect, test } from "../support/test";

test("lists users with apps, masked token, expiry and status", async ({ page }) => {
  await page.goto("/users");
  const row = page.getByRole("row", { name: /Linh Tran/ });
  await expect(row.getByText("🍎🍌🍇 •••")).toBeVisible();
  await expect(row.getByText("in 42 min")).toBeVisible();
  await expect(row.getByText("Active token")).toBeVisible();
  await expect(page.getByRole("row", { name: /An Pham/ }).getByText("in 8 min")).toBeVisible();
  await expect(page.getByRole("row", { name: /Minh Nguyen/ }).getByText("No token yet")).toBeVisible();
  await expect(page.getByRole("row", { name: /Hoa Le/ }).getByText("Revoked")).toBeVisible();
  await expect(page.getByRole("row", { name: /Quang Vo/ }).getByText("Expired").first()).toBeVisible();
});

test("filters ask the API and show its counts", async ({ page, api }) => {
  await page.goto("/users");
  const group = page.getByRole("group", { name: "Filter by token" });
  await expect(group.getByRole("button", { name: /All/ })).toContainText("5");
  await group.getByRole("button", { name: /Revoked/ }).click();
  await expect(page.getByRole("row", { name: /Hoa Le/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /Linh Tran/ })).toHaveCount(0);
  expect(api.requests.some((r) => r.query.filter === "revoked")).toBe(true);
});

test("a search with no match offers Clear search", async ({ page }) => {
  await page.goto("/users");
  await page.getByRole("searchbox", { name: "Search users" }).fill("Thanh Bui");
  await expect(page.getByText("No users match")).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(page.getByRole("row", { name: /Linh Tran/ })).toBeVisible();
});

test("adds a user with a token: no sendToken, token shown once, then sent by email", async ({ page, api }) => {
  await page.goto("/users");
  await page.getByRole("button", { name: "Add user" }).click();
  const dialog = page.getByRole("dialog", { name: "Add user" });
  await dialog.getByRole("button", { name: "Add user" }).click();
  await expect(dialog.getByRole("alert")).toHaveText("Enter a name.");
  await dialog.getByLabel("Full name").fill("Bao Ngo");
  await dialog.getByLabel("Email").fill("bao.ngo@example");
  await dialog.getByRole("button", { name: "Add user" }).click();
  await expect(dialog.getByRole("alert")).toHaveText("Enter a valid email address.");
  await dialog.getByLabel("Email").fill("bao.ngo@example.com");
  await dialog.getByRole("button", { name: "Add user" }).click();

  const token = page.getByRole("dialog", { name: "Token for Bao Ngo" });
  await expect(token).toBeVisible();
  await expect(token.getByText("bao.ngo@example.com · expires after 1 hour")).toBeVisible();
  await expect(token.getByRole("group", { name: "Passcode, 20 emojis" }).locator("span")).toHaveCount(20);
  expect((api.sent("POST", "/admin/users")[0].json as Record<string, unknown>).sendToken).not.toBe(true);
  expect(api.sent("POST", "/admin/users")[0].json).not.toHaveProperty("sendToken", true);

  await page.keyboard.press("Escape");
  await expect(token).toBeVisible();
  await token.getByRole("button", { name: "Send by email" }).click();
  await expect(page.getByText("Token sent to bao.ngo@example.com.")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("row", { name: /Bao Ngo/ })).toBeVisible();
});

test("a duplicate email stays in the form with the API's message", async ({ page }) => {
  await page.goto("/users");
  await page.getByRole("button", { name: "Add user" }).click();
  const dialog = page.getByRole("dialog", { name: "Add user" });
  await dialog.getByLabel("Full name").fill("Another Linh");
  await dialog.getByLabel("Email").fill("linh.tran@example.com");
  await dialog.getByRole("button", { name: "Add user" }).click();
  await expect(dialog.getByRole("alert")).toHaveText("A user with this email already exists.");
  await expect(dialog.getByLabel("Full name")).toHaveValue("Another Linh");
});

test("add without a token only toasts", async ({ page, api }) => {
  await page.goto("/users");
  await page.getByRole("button", { name: "Add user" }).click();
  const dialog = page.getByRole("dialog", { name: "Add user" });
  await dialog.getByLabel("Full name").fill("Bao Ngo");
  await dialog.getByLabel("Email").fill("bao.ngo@example.com");
  await dialog.getByLabel("Generate a token now").uncheck();
  await dialog.getByRole("button", { name: "Add user" }).click();
  await expect(page.getByText("Bao Ngo added.")).toBeVisible();
  expect(api.matching(/POST \/admin\/users\/.+\/tokens/)).toHaveLength(0);
});

test("New token replaces the old one and says so", async ({ page }) => {
  await page.goto("/users");
  await page.getByRole("button", { name: "New token for Linh Tran" }).click();
  const token = page.getByRole("dialog", { name: "Token for Linh Tran" });
  await expect(token.getByText("The previous token for this user no longer works.")).toBeVisible();
});

test("Send says Generate a token first when the code is no longer held", async ({ page, api }) => {
  await page.goto("/users");
  await page.getByRole("button", { name: "Generate token for Minh Nguyen" }).click();
  api.fail("POST /admin/users/:id/tokens/send", 409, "UNPROCESSABLE", "Generate a token first.");
  const token = page.getByRole("dialog", { name: "Token for Minh Nguyen" });
  await token.getByRole("button", { name: "Send by email" }).click();
  await expect(token.getByRole("alert")).toHaveText("Generate a token first.");
  await expect(token.getByRole("button", { name: "Copy token" })).toBeVisible();
});

test("revokes an active token after a confirm", async ({ page, api }) => {
  await page.goto("/users");
  await page.getByRole("button", { name: "Revoke token for An Pham" }).click();
  const confirm = page.getByRole("alertdialog", { name: "Revoke token for An Pham?" });
  await expect(confirm.getByText(/stops working right away/)).toBeVisible();
  await confirm.getByRole("button", { name: "Keep token" }).click();
  expect(api.matching(/DELETE/)).toHaveLength(0);
  await page.getByRole("button", { name: "Revoke token for An Pham" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Revoke token" }).click();
  await expect(page.getByText("Token for An Pham revoked.")).toBeVisible();
  await expect(page.getByRole("row", { name: /An Pham/ }).getByText("Revoked")).toBeVisible();
});

test.describe("Admin role", () => {
  test.use({ sessionKind: "admin" });

  test("active tokens read Hidden and the sent log is not asked for", async ({ page, api }) => {
    await page.goto("/users");
    await expect(page.getByRole("row", { name: /Linh Tran/ }).getByText("Hidden")).toBeVisible();
    expect(api.sent("GET", "/admin/token-log")).toHaveLength(0);
  });
});
