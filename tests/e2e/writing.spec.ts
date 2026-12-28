import { expect, test } from '@playwright/test';
import { openHome, sectionIds } from './home';

/** Runs against the build with drafts, where the example post counts as published. */

test('a post appears on the home page, in the menu, in the terminal and in the feed', async ({ page, request }) => {
  await openHome(page);
  expect(await sectionIds(page)).toEqual(['name', 'skill', 'path', 'writing', 'events', 'contact']);
  await page.keyboard.press('/');
  await page.getByLabel('Command').fill('ls');
  await page.keyboard.press('Enter');
  await expect(page.locator('#terminal .log p').last()).toHaveText('name  SKILL.md  path  writing  events  contact');
  await page.keyboard.press('Escape');
  await page.locator('nav a[href="/#writing"]').click();
  await page.getByRole('link', { name: 'Example post' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Example post');
  expect(await (await request.get('/rss.xml')).text()).toContain('Example post');
});
