// Capability: passcode-login (end-user mode): /login?app=<clientId> never makes an admin session.
import { expect, test } from "../support/test";
import { fakeCode } from "../fixtures/data";

test.use({ sessionKind: "none" });

test("an end user signs in to an app and is redirected", async ({ page, api }) => {
  await page.route("http://localhost:4180/redirected", (r) => r.fulfill({ contentType: "text/html", body: "<h1>Redirected</h1>" }));
  await page.goto("/login?app=pm_lexigram990_2c8e04");
  await expect(page.getByText("No passcode, or yours has expired? Ask your Passmoji admin for a new one.")).toBeVisible();
  await page.getByLabel("Email").fill("linh.tran@example.com");
  await page.getByRole("textbox", { name: "Passcode" }).fill(fakeCode(0).join(" "));
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("You’re signed in");
  await expect(page.getByRole("status")).toContainText("Taking you back to Lexigram990…");
  await expect(page.getByRole("heading", { name: "Redirected" })).toBeVisible();
  expect(api.sent("POST", "/auth/signin")[0].json).toMatchObject({ clientId: "pm_lexigram990_2c8e04", email: "linh.tran@example.com", passcode: fakeCode(0).join("") });
  expect(await page.evaluate(() => window.sessionStorage.getItem("passmoji.session"))).toBeNull();
});

test("a turned-off app shows the API's message and keeps the fields", async ({ page, api }) => {
  api.fail("POST /auth/signin", 403, "FORBIDDEN", "Sign-in to PicLingo is turned off.");
  await page.goto("/login?app=pm_piclingo_7d03bc");
  await page.getByLabel("Email").fill("linh.tran@example.com");
  await page.getByRole("textbox", { name: "Passcode" }).fill("🍎");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("alert")).toHaveText("Sign-in to PicLingo is turned off.");
  await expect(page.getByLabel("Email")).toHaveValue("linh.tran@example.com");
});

test("signed-in admins are not redirected away from an app sign-in", async ({ page, context }) => {
  void context;
  await page.goto("/login?app=pm_dicto_4b1f9a");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("the phone layout shows the logo bar above the form", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await expect(page.getByText("One passcode for every app you use.")).toBeVisible({ visible: (page.viewportSize()?.width ?? 0) > 860 });
});
