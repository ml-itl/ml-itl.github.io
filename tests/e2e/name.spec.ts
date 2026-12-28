import { expect, test } from '@playwright/test';

test('the handle is explained, and every decision gets its own reply', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#name');
  await expect(section.getByRole('heading', { level: 2 })).toContainText('ml-itl');
  await expect(section).toContainText('Michele Liverani');
  const reply = section.getByRole('status');
  const replies = new Set([await reply.textContent()]);
  for (const name of ['approve', 'edit', 'reject']) {
    const button = section.getByRole('button', { name });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(section.locator('[aria-pressed="true"]')).toHaveCount(1);
    replies.add(await reply.textContent());
  }
  expect(replies.size).toBe(4);
});
