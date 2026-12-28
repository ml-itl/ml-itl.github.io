import { expect, test, type Page } from '@playwright/test';
import { openHome } from './home';

const samples = (page: Page) =>
  page.locator('.hero [data-sample]').evaluateAll((paths) => paths.map((path) => path.getAttribute('d')).join());
const readout = (page: Page) => page.locator('[data-readout]');
const own = (page: Page) => page.locator('.hero .own');
const ghost = (page: Page) => page.locator('.hero .ghost');

/** A position inside the figure, as fractions of its width and height. */
async function spot(page: Page, x: number, y: number) {
  const box = (await page.locator('.hero gp-plot').boundingBox())!;
  return { x: box.x + box.width * x, y: box.y + box.height * y };
}

/** Waits for the intro to end and the samples to rest. */
async function settle(page: Page) {
  await expect(page.locator('.hero [data-point]').last()).toHaveAttribute('style', /--seen: 1\.000/);
  await expect(async () => {
    const before = await samples(page);
    await page.waitForTimeout(150);
    expect(await samples(page)).toBe(before);
  }).toPass();
}

// How long it takes is a unit test of the motion: slow machines draw few frames.
test('the career plays in by itself, one point at a time', async ({ page }) => {
  await page.addInitScript(() => {
    const counts: number[] = [];
    Object.assign(window, { counts });
    document.addEventListener(
      'gp:frame',
      ({ target, detail }: CustomEventInit & Event) => {
        if ((target as Element).matches('.hero gp-plot') && counts.at(-1) !== detail.n) counts.push(detail.n);
      },
      true,
    );
  });
  await openHome(page);
  await settle(page);
  const counts = await page.evaluate(() => (window as unknown as { counts: number[] }).counts);
  expect(counts[0]).toBe(0);
  expect(counts.at(-1)).toBe(5);
  expect(counts).toEqual(counts.toSorted((a, b) => a - b));
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('scrolling moves the samples and leaves the data alone', async ({ page }) => {
  await openHome(page);
  await settle(page);
  const mean = () => page.locator('.hero [data-mean]').getAttribute('d');
  const [samplesBefore, meanBefore] = [await samples(page), await mean()];
  await page.evaluate(() => scrollTo(0, 300));
  await expect.poll(() => samples(page)).not.toBe(samplesBefore);
  expect(await mean()).toBe(meanBefore);
  await expect(readout(page)).toContainText('n = 5');
});

test('hovering stirs the samples, and they settle when the pointer rests', async ({ page, isMobile }) => {
  test.skip(isMobile, 'touch screens do not hover');
  await openHome(page);
  await settle(page);
  const start = await spot(page, 0.3, 0.7);
  await page.mouse.move(start.x, start.y);
  const before = await samples(page);
  await page.mouse.move(start.x + 200, start.y, { steps: 5 });
  await expect.poll(() => samples(page)).not.toBe(before);
  await settle(page);
  await expect(ghost(page)).toHaveCount(0);
});

test('hovering beyond today previews a point, and a click keeps it', async ({ page, isMobile }) => {
  test.skip(isMobile, 'touch screens do not hover');
  await openHome(page);
  await settle(page);
  const future = await spot(page, 0.92, 0.6);
  const past = await spot(page, 0.4, 0.6);
  await page.mouse.move(future.x, future.y);
  await expect(ghost(page)).toHaveCSS('opacity', '1');
  await expect(own(page)).toHaveCount(0);

  // The preview is only a preview.
  await page.mouse.move(past.x, past.y);
  await expect(ghost(page)).toHaveCount(0);

  await page.mouse.click(future.x, future.y);
  await expect(own(page)).toHaveCount(1);
  await page.mouse.move(past.x, past.y);
  await expect(readout(page)).toContainText('n = 6');
  await page.getByRole('button', { name: 'clear' }).click();
  await expect(own(page)).toHaveCount(0);
});

test('a click or tap adds data after today only', async ({ page, isMobile }) => {
  await openHome(page);
  const press = async (x: number, y: number) => {
    const at = await spot(page, x, y);
    await (isMobile ? page.touchscreen.tap(at.x, at.y) : page.mouse.click(at.x, at.y));
  };
  await press(0.4, 0.85);
  await expect(own(page)).toHaveCount(0);
  await press(0.92, 0.6);
  await expect(own(page)).toHaveCount(1);
});

test('resample draws new functions', async ({ page }) => {
  await openHome(page);
  await settle(page);
  const before = await samples(page);
  await page.getByRole('button', { name: 'resample' }).click();
  expect(await samples(page)).not.toBe(before);
});

test('stays still and complete with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openHome(page);
  await expect(readout(page)).toContainText('n = 5');
  const before = await samples(page);
  await page.evaluate(() => scrollTo(0, 200));
  await page.waitForTimeout(200);
  expect(await samples(page)).toBe(before);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the finished figure and the content are there', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Michele Liverani');
    expect(await page.locator('.hero [data-mean]').getAttribute('d')).toMatch(/^M/);
    await expect(page.locator('.hero [data-point]')).toHaveCount(5);
  });
});
