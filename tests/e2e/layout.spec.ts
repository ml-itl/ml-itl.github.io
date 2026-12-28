import { expect, test } from '@playwright/test';
import { openHome, overflow, scrollToEnd } from './home';

/** The page at sizes set by hand, from the smallest phones to large screens. */

const screens = [
  [320, 568],
  [390, 844],
  [768, 1024],
  [960, 700],
  [1280, 800],
  [1920, 1200],
] as const;

for (const [width, height] of screens) {
  test.describe(`at ${width} by ${height}`, () => {
    test.use({ viewport: { width, height } });

    test('the lane is clear of the text and nothing is cut off', async ({ page }) => {
      await openHome(page);
      const { laneLeft, laneRight, textLeft } = await page.evaluate(() => {
        const boxes = (selector: string) =>
          [...document.querySelectorAll(selector)].map((el) => el.getBoundingClientRect());
        const lane = boxes('.car svg, .pit svg, .dots, tow-car h2');
        return {
          laneLeft: Math.min(...lane.map(({ left }) => left)),
          laneRight: Math.max(...lane.map(({ right }) => right)),
          textLeft: Math.min(...boxes('tow-car h2 + div').map(({ left }) => left)),
        };
      });
      expect(laneRight).toBeLessThanOrEqual(textLeft + 0.5);
      expect(laneLeft).toBeGreaterThanOrEqual(0);
      expect(await overflow(page)).toBeLessThanOrEqual(0);
    });

    test('the car parks in the pit, beside the portrait', async ({ page }) => {
      await openHome(page);
      await scrollToEnd(page);
      await expect(page.locator('[data-pit-timer]')).toHaveText('Pit stop: 2.00 s');
      const [car, pit, portrait, title, dots] = await Promise.all(
        ['.car svg', '.pit svg', '.contact img', '#contact h2', '.dots'].map(
          async (selector) => (await page.locator(selector).boundingBox())!,
        ),
      );
      expect(Math.abs(car!.y - pit!.y)).toBeLessThan(3);
      expect(car!.y).toBeGreaterThan(title!.y + title!.height);
      expect(dots!.y + dots!.height).toBeLessThanOrEqual(title!.y + 0.5);
      expect(Math.abs(car!.y + car!.height / 2 - portrait!.y - portrait!.height / 2)).toBeLessThan(100);
    });
  });
}

for (const [width, height] of [[320, 568], [360, 640], [375, 553], [844, 390]] as const) {
  test(`the hero figure is readable on a ${width} by ${height} screen`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openHome(page);
    const figure = (await page.locator('.hero gp-plot').boundingBox())!;
    expect(figure.height).toBeGreaterThanOrEqual(150);
    const resample = (await page.getByRole('button', { name: 'resample' }).boundingBox())!;
    expect(resample.y).toBeGreaterThan(figure.y + figure.height);
  });
}

for (const width of [320, 360, 390, 600, 820]) {
  test.describe(`at ${width} px wide`, () => {
    test.use({ viewport: { width, height: 844 } });

    test('the contact section is balanced', async ({ page }) => {
      await openHome(page);
      const { left, right, gap } = await page.evaluate(() => {
        const contents = (el: Element) => {
          if (el.matches('img')) return el.getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(el);
          return range.getBoundingClientRect();
        };
        const column = document.querySelector('.contact')!.getBoundingClientRect();
        const parts = [...document.querySelectorAll('.contact img, .contact .lead a, .contact .radio')].map(contents);
        const portrait = document.querySelector('.contact img')!.getBoundingClientRect();
        return {
          left: Math.min(...parts.map((part) => part.left)) - column.left,
          right: column.right - Math.max(...parts.map((part) => part.right)),
          gap: portrait.left - document.querySelector('.pit svg')!.getBoundingClientRect().right,
        };
      });
      expect(Math.abs(left - right)).toBeLessThan(6);
      expect(gap).toBeGreaterThan(20);
    });

    test('the menu fits', async ({ page }) => {
      await openHome(page);
      const { spare, gap } = await page.locator('nav').evaluate((nav) => {
        const links = [...nav.children].map((link) => link.getBoundingClientRect());
        return {
          spare: nav.getBoundingClientRect().right - links.at(-1)!.right,
          gap: Math.min(...links.slice(1).map(({ left }, i) => left - links[i]!.right)),
        };
      });
      expect(spare).toBeGreaterThanOrEqual(-0.5);
      expect(gap).toBeGreaterThanOrEqual(3.9);
    });
  });
}

for (const width of [390, 820, 1280]) {
  test(`the LinkedIn link is on one line at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await openHome(page);
    expect(await page.locator('.contact .lead a').evaluate((link) => link.getClientRects().length)).toBe(1);
  });
}

test('on a short phone the LinkedIn link is still in view at the end', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await openHome(page);
  await scrollToEnd(page);
  const link = (await page.locator('.contact .lead').boundingBox())!;
  const header = (await page.locator('header').boundingBox())!;
  expect(link.y).toBeGreaterThan(header.y + header.height);
});
