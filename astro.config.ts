import sitemap from '@astrojs/sitemap';
import type { AstroIntegration } from 'astro';
import { defineConfig } from 'astro/config';
import { site } from './src/config/site';

/** Serves the internal design rules at /design with `npm run dev`. They are never built. */
const designPage: AstroIntegration = {
  name: 'design-page',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command === 'dev') injectRoute({ pattern: '/design', entrypoint: './src/internal/design.astro' });
    },
  },
};

export default defineConfig({
  site: site.url,
  integrations: [sitemap(), designPage],
  // Scripts stay in files: the Content-Security-Policy in Base.astro forbids inline ones.
  vite: { build: { assetsInlineLimit: 0 } },
});
