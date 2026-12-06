import { expect, test } from '@playwright/test';
import { signInAdmin } from './helpers';

test('admin signs in, adds a user with a token, then revokes it', async ({ page }) => {
  await signInAdmin(page);
  await expect(page.getByRole('heading', { name: 'Users', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Add user' }).click();
  await page.getByLabel('Full name').fill('Bao Ngo');
  await page.getByLabel('Email').fill('bao.ngo@example.com');
  await page.getByRole('dialog').getByRole('button', { name: 'Add user' }).click();

  const tok = page.getByRole('dialog', { name: 'Token for Bao Ngo' });
  await expect(tok).toBeVisible();
  await expect(tok.getByRole('group', { name: '20 emojis' }).locator('> div')).toHaveCount(20);
  await tok.getByRole('button', { name: 'Done' }).click();

  const row = page.getByRole('row', { name: /Bao Ngo/ });
  await expect(row.getByText('Active token')).toBeVisible();
  await row.getByRole('button', { name: 'Revoke' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Revoke token' }).click();
  await expect(page.getByText('Token for Bao Ngo revoked.')).toBeVisible();
  await expect(row.getByText('Revoked')).toBeVisible();
});

test('end user signs in to an app with a generated token', async ({ page }) => {
  await signInAdmin(page);
  await page.getByRole('row', { name: /Minh Nguyen/ }).getByRole('button', { name: 'Generate token' }).click();
  const tok = page.getByRole('dialog', { name: 'Token for Minh Nguyen' });
  await expect(tok).toBeVisible();
  const emojis = (await tok.getByRole('group', { name: '20 emojis' }).locator('> div').allTextContents()).join('');
  expect(Array.from(emojis)).toHaveLength(20);
  await tok.getByRole('button', { name: 'Done' }).click();

  // same page session keeps the in-memory backend; navigate within the SPA
  await page.evaluate(() => { history.pushState({}, '', '/login?app=pm_dicto_7f3a91'); dispatchEvent(new PopStateEvent('popstate')); });
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await page.getByLabel('Passcode', { exact: true }).fill(emojis);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Taking you back to Dicto.…')).toBeVisible();
});

test('admin adds an app and sees the secret once', async ({ page }) => {
  await signInAdmin(page, '/apps');
  await page.getByRole('button', { name: 'Add app' }).first().click();
  await page.getByLabel('App name').fill('Flashcards');
  await page.getByLabel('Redirect address').fill('http://flashcards.local/callback');
  await page.getByRole('dialog').getByRole('button', { name: 'Add app' }).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Plain http:// is not allowed.');
  await page.getByLabel('Redirect address').fill('flash://callback');
  await page.getByRole('dialog').getByRole('button', { name: 'Add app' }).click();
  const sec = page.getByRole('dialog', { name: 'Client secret' });
  await expect(sec.getByTestId('secret-value')).toHaveText(/^pm_sk_[0-9a-f]{32}$/);
  await sec.getByRole('button', { name: 'I saved it' }).click();
  await expect(page.getByTestId('secret-value')).toHaveCount(0);
  await expect(page.getByText(/4 apps/)).toBeVisible();
});

test('admin trusts an IP and blocks another permanently', async ({ page }) => {
  await signInAdmin(page, '/security');
  await page.getByRole('button', { name: 'Trust an IP' }).click();
  await page.getByLabel('IP address', { exact: true }).fill('203.0.113.99');
  await page.getByLabel('Note', { exact: true }).fill('Home');
  await page.getByRole('dialog').getByRole('button', { name: 'Trust IP' }).click();
  await expect(page.getByRole('row', { name: /203\.0\.113\.99/ }).getByText('Trusted')).toBeVisible();

  await page.getByRole('row', { name: /192\.0\.2\.188/ }).getByRole('button', { name: 'Block permanently' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Block permanently' }).click();
  await expect(page.getByRole('row', { name: /192\.0\.2\.188/ }).getByText('Blocked permanently')).toBeVisible();
});

test('login pauses after repeated wrong passcodes', async ({ page }) => {
  await page.goto('/login');
  for (let i = 0; i < 5; i++) {
    await page.getByLabel('Passcode', { exact: true }).fill('wrong');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
  }
  await expect(page.getByText('Sign-in is paused for a while')).toBeVisible();
  await expect(page.getByLabel('Passcode', { exact: true })).toHaveCount(0);
});

test('phone width: sidebar becomes a top bar and nothing scrolls sideways', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signInAdmin(page);
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBe(false);
});
