// Capability: design-system. Axe on every screen, serious and critical only.
import { expect, test } from "../support/test";
import { expectNoSeriousA11yIssues } from "../support/axe";

for (const [name, path] of [["Users", "/users"], ["Apps", "/apps"], ["Security", "/security"], ["Settings", "/settings"]] as const) {
  test(`${name} has no serious accessibility issues`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("status")).toHaveCount(0);
    await expectNoSeriousA11yIssues(page, name);
  });
}

test.describe("signed out", () => {
  test.use({ sessionKind: "none" });
  test("Sign in has no serious accessibility issues", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
    await expectNoSeriousA11yIssues(page, "Sign in");
  });
});
