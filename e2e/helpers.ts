import { expect, type Page } from '@playwright/test';

export const ADMIN = '🚀🍉🔑🌙🐢🎈🌻🍎⚓🔔🍒🌈🐶🧊🎵🍋🌵⭐🚲🍄';

export async function signInAdmin(page: Page, path = '/users') {
  await page.goto(path);
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await page.getByLabel('Passcode', { exact: true }).fill(ADMIN);
  await page.getByRole('button', { name: 'Sign in' }).click();
}
