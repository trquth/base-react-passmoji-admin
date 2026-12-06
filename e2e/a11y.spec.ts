import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { signInAdmin } from './helpers';

const audit = async (page: import('@playwright/test').Page) => {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  return r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
};

test('login page has no axe violations', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  expect(await audit(page)).toEqual([]);
});

for (const path of ['/users', '/apps', '/security', '/settings']) {
  test(`${path} has no axe violations`, async ({ page }) => {
    await signInAdmin(page, path);
    await expect(page.locator('main.main h1')).toBeVisible();
    await page.waitForTimeout(600);
    expect(await audit(page)).toEqual([]);
  });
}

test('modals have no axe violations', async ({ page }) => {
  await signInAdmin(page, '/users');
  await page.getByRole('button', { name: 'Add user' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await audit(page)).toEqual([]);
});
