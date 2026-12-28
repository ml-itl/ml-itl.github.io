import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openHome, overflow } from './home';

test('the theme choice survives a reload', async ({ page }) => {
  await openHome(page);
  await page.getByRole('button', { name: 'dark' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'dark' })).toHaveAttribute('aria-pressed', 'true');
});

test('SKILL.md stays general', async ({ page }) => {
  await page.goto('/');
  const text = await page.locator('#skill').innerText();
  expect(text).toContain('description:');
  expect(text).not.toMatch(/ferrari|scuderia|vislab|F1|formula|aerodynamic|petabyte|cost cap|AWS|in-house/i);
});

test('contact goes through LinkedIn, and no email address is given away', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('#contact a[href*="linkedin.com"]')).toBeVisible();
  expect(await (await request.get('/')).text()).not.toMatch(/mailto:|@gmail/);
});

test('the internal design rules stay out of the build', async ({ page, request }) => {
  expect((await request.get('/design/')).status()).toBe(404);
  await page.goto('/');
  await expect(page.locator('a[href*="design"]')).toHaveCount(0);
});

test('drafts stay out of the build', async ({ page, request }) => {
  expect((await request.get('/writing/example/')).status()).toBe(404);
  expect(await (await request.get('/rss.xml')).text()).not.toContain('Example post');
  await page.goto('/');
  await expect(page.locator('#writing')).toHaveCount(0);
});

for (const path of ['/', '/404.html']) {
  test(`${path} is accessible, fits the screen and respects the security policy`, async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
    page.on('pageerror', (error) => problems.push(error.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    for (const theme of ['light', 'dark']) {
      await page.evaluate((name) => (document.documentElement.dataset.theme = name), theme);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => `${theme}: ${id} ${nodes.map(({ target }) => target).join(' ')}`)).toEqual([]);
    }
    expect(problems).toEqual([]);
  });
}

test('every internal link leads somewhere', async ({ page, request }) => {
  await page.goto('/');
  const hrefs = await page.locator('a[href^="/"]').evaluateAll((links) => links.map((a) => a.getAttribute('href')!));
  for (const href of new Set(hrefs)) {
    const [path, hash] = href.split('#');
    expect((await request.get(path!)).status(), href).toBe(200);
    if (hash) await expect(page.locator(`[id="${hash}"]`), href).toHaveCount(1);
  }
});
