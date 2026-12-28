import { expect, test, type Page } from '@playwright/test';
import { openHome } from './home';

const terminal = (page: Page) => page.getByRole('dialog', { name: 'Terminal' });

async function type(page: Page, command: string) {
  await page.getByLabel('Command').fill(command);
  await page.keyboard.press('Enter');
}

test('opens with a slash, adds data and navigates', async ({ page }) => {
  await openHome(page);
  await page.keyboard.press('/');
  await expect(terminal(page)).toBeVisible();
  await type(page, 'whoami');
  await expect(terminal(page)).toContainText('ML in the loop');
  await type(page, 'observe 2029 1');
  await expect(page.locator('.hero .own')).toHaveCount(1);
  await type(page, 'cat SKILL.md');
  await expect(terminal(page)).toBeHidden();
  await expect(page).toHaveURL(/#skill$/);
  await expect(page.locator('#skill')).toBeInViewport();
});

test('lists only the sections on the page', async ({ page }) => {
  await openHome(page);
  await page.getByRole('button', { name: /terminal/ }).click();
  await type(page, 'ls');
  await expect(page.locator('#terminal .log p').last()).toHaveText('name  SKILL.md  path  events  contact');
});

test('prints input as text, never as HTML', async ({ page }) => {
  await openHome(page);
  await page.getByRole('button', { name: /terminal/ }).click();
  await type(page, '<img src=x onerror=alert(1)>');
  await expect(page.locator('#terminal .log img')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});
