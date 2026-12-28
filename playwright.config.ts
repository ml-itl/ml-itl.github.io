import { defineConfig, devices } from '@playwright/test';

/** Two builds are tested: the public one, and one with drafts, which has a "writing" section. */
const builds = {
  public: { dir: 'dist', port: 4327 },
  drafts: { dir: 'dist-drafts', port: 4328 },
};
const address = ({ port }: { port: number }) => `http://localhost:${port}`;
/** Tests of the page as a whole also run with the extra section. */
const withWriting = /(layout|tow-car|writing)\.spec\.ts/;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: { baseURL: address(builds.public), trace: 'on-first-retry' },
  projects: [
    { name: 'chromium', testIgnore: /writing/, use: devices['Desktop Chrome'] },
    { name: 'webkit', testIgnore: /writing/, use: devices['Desktop Safari'] },
    { name: 'android', testIgnore: /writing|layout/, use: devices['Pixel 7'] },
    { name: 'iphone', testIgnore: /writing|layout/, use: devices['iPhone 15'] },
    { name: 'drafts', testMatch: withWriting, use: { ...devices['Desktop Chrome'], baseURL: address(builds.drafts) } },
  ],
  // Tests run against finished builds: `npm run build` and `npm run build:drafts` first.
  webServer: Object.values(builds).map(({ dir, port }) => ({
    command: `npx astro preview --ignore-lock --outDir ${dir} --port ${port}`,
    port,
    reuseExistingServer: false,
  })),
});
