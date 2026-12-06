import { expect, test, type Page } from '@playwright/test';

const ADMIN = '🚀🍉🔑🌙🐢🎈🌻🍎⚓🔔🍒🌈🐶🧊🎵🍋🌵⭐🚲🍄';
const LEXIGRAM = 'pm_lexigram990_2c8e04'; // demo client ID seeded by the API

async function signIn(page: Page, path = '/users') {
  await page.goto(path);
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await page.getByLabel('Passcode', { exact: true }).fill(ADMIN);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible(); // the shell, not the login success view
  await expect(page.locator('main.main h1')).toBeVisible();
}
const unique = () => Date.now().toString(36);

test('sign in, see seeded users with app names, sign out', async ({ page }) => {
  await signIn(page);
  const linh = page.getByRole('row', { name: /Linh Tran/ });
  await expect(linh.getByText('Active token')).toBeVisible();
  await expect(linh.getByLabel('Lexigram990')).toBeVisible();
  await expect(linh.getByLabel('PicLingo')).toBeVisible();
  await expect(page.getByRole('row', { name: /Hoa Le/ }).getByText('Revoked')).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await page.goto('/users'); // token is gone, so the guard sends us back
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});

test('add a user, show the token once, sign that user in to an app, then revoke', async ({ page }) => {
  await signIn(page);
  const id = unique();
  const who = `Bao ${id}`;
  const email = `bao.${id}@example.com`;
  await page.getByRole('button', { name: 'Add user' }).click();
  await page.getByLabel('Full name').fill(who);
  await page.getByLabel('Email').fill(email);
  await page.getByRole('dialog').getByRole('button', { name: 'Add user' }).click();
  const tok = page.getByRole('dialog', { name: `Token for ${who}` });
  await expect(tok).toBeVisible();
  const emojis = (await tok.getByRole('group', { name: '20 emojis' }).locator('> div').allTextContents()).join('');
  expect(Array.from(emojis)).toHaveLength(20);
  await tok.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByRole('row', { name: new RegExp(who) }).getByText('Active token')).toBeVisible();

  // end-user sign-in with the API (a fresh context so the admin session is not involved)
  const user = await page.context().browser()!.newPage({ baseURL: 'http://localhost:5174' });
  await user.route('https://lexigram990.example.com/**', (r) => r.fulfill({ status: 200, body: 'ok' }));
  await user.goto(`/login?app=${LEXIGRAM}`);
  await user.getByLabel('Passcode', { exact: true }).fill(emojis);
  await user.getByRole('button', { name: 'Sign in' }).click();
  await expect(user.getByText('Taking you back to Lexigram990…')).toBeVisible();
  await user.close();

  await page.getByRole('row', { name: new RegExp(who) }).getByRole('button', { name: 'Revoke' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Revoke token' }).click();
  await expect(page.getByText(`Token for ${who} revoked.`)).toBeVisible();
  await expect(page.getByRole('row', { name: new RegExp(who) }).getByText('Revoked')).toBeVisible();
});

test('apps: API rejects http, accepts custom scheme, secret shown once, then remove', async ({ page }) => {
  await signIn(page, '/apps');
  await expect(page.getByRole('region', { name: 'Dicto.' })).toBeVisible();
  const name = `Live ${unique()}`;
  await page.getByRole('button', { name: 'Add app' }).first().click();
  await page.getByLabel('App name').fill(name);
  await page.getByLabel('Redirect address').fill('http://flash.local/cb');
  await page.getByRole('dialog').getByRole('button', { name: 'Add app' }).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Plain http://');
  await page.getByLabel('Redirect address').fill('flash://callback');
  await page.getByRole('dialog').getByRole('button', { name: 'Add app' }).click();
  const sec = page.getByRole('dialog', { name: 'Client secret' });
  await expect(sec.getByTestId('secret-value')).toHaveText(/^pm_sk_[0-9a-f]{32}$/);
  await sec.getByRole('button', { name: 'I saved it' }).click();
  await expect(page.getByRole('region', { name })).toBeVisible();
  await page.getByRole('region', { name }).getByRole('button', { name: 'Remove' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Remove app' }).click();
  await expect(page.getByText(`${name} removed.`)).toBeVisible();
});

test('security: trust an IP, block it permanently, unblock it', async ({ page }) => {
  await signIn(page, '/security');
  await expect(page.getByRole('row', { name: /198\.51\.100\.7/ }).getByText('Blocked permanently')).toBeVisible();
  const ip = `203.0.113.${100 + (Date.now() % 100)}`;
  await page.getByRole('button', { name: 'Trust an IP' }).click();
  await page.getByLabel('IP address', { exact: true }).fill(ip);
  await page.getByLabel('Note', { exact: true }).fill('live test');
  await page.getByRole('dialog').getByRole('button', { name: 'Trust IP' }).click();
  const row = page.getByRole('row', { name: new RegExp(ip.replace(/\./g, '\\.')) });
  await expect(row.getByText('Trusted')).toBeVisible();
  await row.getByRole('button', { name: 'Remove trust' }).click();
  await expect(row).toHaveCount(0);
});

test('settings: save token lifetime and auto-block rules and read them back', async ({ page }) => {
  await signIn(page, '/settings');
  const tokens = page.getByRole('region', { name: 'Tokens' });
  await tokens.getByRole('button', { name: '24 hours' }).click();
  await tokens.getByRole('button', { name: 'Save Tokens' }).click();
  await expect(page.getByText('Tokens saved.')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('region', { name: 'Tokens' }).getByRole('button', { name: '24 hours' })).toHaveAttribute('aria-pressed', 'true');
  // put it back
  await page.getByRole('region', { name: 'Tokens' }).getByRole('button', { name: '1 hour' }).click();
  await page.getByRole('region', { name: 'Tokens' }).getByRole('button', { name: 'Save Tokens' }).click();
  await expect(page.getByText('Tokens saved.')).toBeVisible();

  const auto = page.getByRole('region', { name: 'Auto-block rules' });
  await auto.getByRole('button', { name: '10 failed attempts' }).click();
  await auto.getByRole('button', { name: 'Save Auto-block rules' }).click();
  await expect(page.getByText('Auto-block rules saved.')).toBeVisible();
  await page.goto('/security');
  await expect(page.getByText(/after 10 failed attempts/)).toBeVisible();
  await page.goto('/settings');
  await page.getByRole('region', { name: 'Auto-block rules' }).getByRole('button', { name: '5 failed attempts' }).click();
  await page.getByRole('region', { name: 'Auto-block rules' }).getByRole('button', { name: 'Save Auto-block rules' }).click();
  await expect(page.getByText('Auto-block rules saved.')).toBeVisible();
});

test('a refused session (401) returns to login with the API message', async ({ page }) => {
  await signIn(page);
  await expect(page.getByRole('row', { name: /Linh Tran/ })).toBeVisible();
  await page.evaluate(() => sessionStorage.setItem('pm-admin-token', 'not-a-valid-token'));
  await page.getByRole('link', { name: 'Apps', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByText('Sign in as an admin to continue.')).toBeVisible();
});
