import { expect, test, type Page } from '@playwright/test';
import { openHome, scrollToEnd, sectionIds } from './home';

const track = (page: Page) => page.locator('tow-car');
const car = (page: Page) => page.locator('.car svg');
const done = (page: Page) => page.locator('.dots [data-done]');

/** Scrolls until section `id` is `extra` pixels above the top of the screen. */
const scrollPast = (page: Page, id: string, extra = 0) =>
  page.locator(`#${id}`).evaluate((el, by) => scrollTo(0, el.getBoundingClientRect().top + scrollY + by), extra);

test('tows a title, drops it at the end of its section, and takes it back', async ({ page }) => {
  await openHome(page);
  const top = () => page.locator('#name h2').evaluate((h) => Math.round(h.getBoundingClientRect().top + scrollY));
  const natural = await top();

  await scrollPast(page, 'skill', 400);
  const title = (await page.locator('#skill h2').boundingBox())!;
  const towing = (await car(page).boundingBox())!;
  const rope = towing.y - title.y - title.height;
  expect(rope).toBeGreaterThan(10);
  expect(rope).toBeLessThan(40);
  expect(Math.abs(towing.x + towing.width / 2 - title.x - title.width / 2)).toBeLessThan(2);
  await expect(track(page)).toHaveAttribute('data-towing', '');

  const [titleEnd, contentEnd] = await page
    .locator('#name')
    .evaluate((el) => ['h2', 'h2 + div'].map((part) => el.querySelector(part)!.getBoundingClientRect().bottom));
  expect(Math.abs(titleEnd! - contentEnd!)).toBeLessThan(2);

  await page.evaluate(() => scrollTo(0, 0));
  expect(await top()).toBe(natural);
});

test('menu links land with the title clear of the car', async ({ page }) => {
  await openHome(page);
  for (const id of await sectionIds(page)) {
    await page.locator(`nav a[href="/#${id}"]`).click();
    const title = page.locator(`#${id} h2`);
    const gap = () =>
      title.evaluate(
        (h) => document.querySelector('.car svg')!.getBoundingClientRect().top - h.getBoundingClientRect().bottom,
      );
    await expect.poll(gap, { message: id }).toBeGreaterThan(8);
    await expect.poll(gap, { message: id }).toBeLessThan(40);
    await expect(title).toBeInViewport({ ratio: 1 });
  }
});

test('scrolling is smooth: nothing trails behind, and the page is not touched on every frame', async ({ page }) => {
  await openHome(page);
  await scrollPast(page, 'skill', 200);
  await page.waitForTimeout(300);
  const { spread, writes } = await page.evaluate(async () => {
    const track = document.querySelector('tow-car')!;
    let writes = 0;
    const watcher = new MutationObserver((changes) => (writes += changes.length));
    watcher.observe(track, { attributes: true, childList: true, characterData: true, subtree: true });
    const tops: number[] = [];
    for (let i = 0; i < 40; i++) {
      scrollBy(0, 6);
      // Read before any script can react: what the browser alone would paint.
      tops.push(track.querySelector('.car svg')!.getBoundingClientRect().top);
      await new Promise(requestAnimationFrame);
    }
    watcher.disconnect();
    return { spread: Math.max(...tops) - Math.min(...tops), writes };
  });
  expect(spread).toBeLessThan(1);
  expect(writes).toBe(0);
});

test('each finished section turns a dot purple, and the dots stay in view', async ({ page }) => {
  await openHome(page);
  const sectors = (await sectionIds(page)).slice(2);
  await expect(page.locator('.dots i')).toHaveCount(sectors.length);
  await scrollPast(page, 'skill', 100);
  await expect(done(page)).toHaveCount(0);
  for (const [i, id] of sectors.entries()) {
    await page.locator(`nav a[href="/#${id}"]`).click();
    await expect(done(page), id).toHaveCount(i + 1);
    await expect(page.locator('.dots')).toBeInViewport({ ratio: 1 });
  }
  await scrollPast(page, 'skill', 100);
  await expect(done(page)).toHaveCount(0);
});

test('with reduced motion the pit stop is instant', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openHome(page);
  await scrollToEnd(page);
  expect(await page.locator('[data-pit-timer]').textContent()).toBe('Pit stop: 2.00 s');
});
