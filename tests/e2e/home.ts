import { expect, type Page } from '@playwright/test';

/** Opens the home page and waits until its scripts and fonts are ready. */
export async function openHome(page: Page) {
  await page.goto('/');
  await expect(page.locator('.hero gp-plot')).toHaveAttribute('data-ready', '');
  await expect(page.locator('tow-car')).toHaveAttribute('data-ready', '');
  await page.evaluate(() => document.fonts.ready);
}

/** Ids of the sections on the page: "writing" is only there once a post is published. */
export const sectionIds = (page: Page) =>
  page.locator('tow-car > section').evaluateAll((sections) => sections.map(({ id }) => id));

export async function scrollToEnd(page: Page) {
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(page.locator('tow-car')).toHaveAttribute('data-parked', '');
}

/** Pixels by which the page is wider than the screen. */
export const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
