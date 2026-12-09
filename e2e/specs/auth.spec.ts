// Capability: admin-auth and passcode-login (admin mode). Sign-in, guards, 401 and role errors.
import { expect, test } from "../support/test";
import { fakeCode } from "../fixtures/data";

test.use({ sessionKind: "none" });

const PASSCODE = fakeCode(0).join("");

async function fill(page: import("@playwright/test").Page, email = "admin@example.com", passcode = PASSCODE) {
  await page.getByLabel("Email").fill(email);
  await page.getByRole("textbox", { name: "Passcode" }).fill(passcode);
}

test("a signed-out visitor is sent to sign-in and returns to the page they asked for", async ({ page, api }) => {
  await page.goto("/security");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await fill(page);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/security$/);
  const sent = api.sent("POST", "/auth/admin/signin")[0].json as Record<string, string>;
  expect(sent).toEqual({ email: "admin@example.com", passcode: PASSCODE });
});

test("a signed-in reload stays signed in; sessionStorage only", async ({ page }) => {
  await page.goto("/login");
  await fill(page);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/users$/);
  await page.reload();
  await expect(page).toHaveURL(/\/users$/);
  expect(await page.evaluate(() => window.localStorage.length)).toBe(0);
  expect(await page.evaluate(() => window.sessionStorage.getItem("passmoji.session"))).toContain("accessToken");
});

test("an invalid email shows the hint and sends nothing; typing clears it", async ({ page, api }) => {
  await page.goto("/login");
  await fill(page, "linh@");
  // The button reads as disabled until the form is ready, so a submit attempt is Enter
  await page.getByRole("textbox", { name: "Passcode" }).press("Enter");
  await expect(page.getByText("Enter a full email address, like name@example.com.")).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  expect(api.sent("POST", "/auth/admin/signin")).toHaveLength(0);
  await page.getByLabel("Email").fill("linh@example.com");
  await expect(page.getByText("The email on your Passmoji account.")).toBeVisible();
});

test("a wrong passcode: alert, attempts left, empty focused passcode", async ({ page, api }) => {
  api.fail("POST /auth/admin/signin", 401, "INVALID_CREDENTIALS", "That email and passcode don't match, or the passcode has expired.", { attemptsLeft: 2 });
  await page.goto("/login");
  await fill(page);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("alert")).toHaveText("That email and passcode don't match, or the passcode has expired. 2 attempts left before sign-in is paused.");
  await expect(page.getByRole("textbox", { name: "Passcode" })).toBeFocused();
  await expect(page.getByRole("textbox", { name: "Passcode" })).toHaveValue("");
  await page.getByRole("textbox", { name: "Passcode" }).fill("x");
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("paused: shows the wait; permanent: leaves it out", async ({ page, api }) => {
  api.fail("POST /auth/admin/signin", 429, "TOO_MANY_ATTEMPTS", "Sign-in is paused for a while.", { retryAfterSeconds: 700 });
  await page.goto("/login");
  await fill(page);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Try again in 12 minutes.");
  await expect(page.getByLabel("Email")).toHaveCount(0);
});

test("permanent block says to ask an admin", async ({ page, api }) => {
  api.fail("POST /auth/admin/signin", 429, "TOO_MANY_ATTEMPTS", "Blocked.", { retryAfterSeconds: null });
  await page.goto("/login");
  await fill(page);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("ask your Passmoji admin");
  await expect(page.getByRole("alert")).not.toContainText("Try again in");
});

test("show and hide the passcode", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("textbox", { name: "Passcode" }).fill("abc");
  await expect(page.locator("#login-passcode")).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Show passcode" }).click();
  await expect(page.locator("#login-passcode")).toHaveAttribute("type", "text");
  await expect(page.getByRole("button", { name: "Hide passcode" })).toHaveAttribute("aria-pressed", "true");
});

test.describe("while signed in", () => {
  test.use({ sessionKind: "owner" });

  test("a 401 signs out once, shows the API message and returns to the page after sign-in", async ({ page, api }) => {
    api.fail("GET /admin/apps", 401, "UNAUTHORIZED", "You were signed out after being away. Sign in again.");
    await page.goto("/apps");
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByText("You were signed out after being away. Sign in again.")).toBeVisible();
    expect(await page.evaluate(() => window.sessionStorage.getItem("passmoji.session"))).toBeNull();
  });

  test("a 403 ADMIN_ROLE_REQUIRED keeps the session and shows can't open", async ({ page, api }) => {
    api.fail("GET /admin/apps", 403, "ADMIN_ROLE_REQUIRED", "Only the owner can open this part of Passmoji Admin.");
    await page.goto("/apps");
    await expect(page.getByText("You can't open this page")).toBeVisible();
    expect(await page.evaluate(() => window.sessionStorage.getItem("passmoji.session"))).toContain("accessToken");
  });

  test("signed in, /login goes to Users", async ({ page }) => {
    await page.goto("/login");
    await expect(page).toHaveURL(/\/users$/);
  });
});
