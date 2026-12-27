import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The live site is built with SITE_URL=https://faithapps.pages.dev. Without it, canonical links and the sitemap are left out.
const site = process.env.SITE_URL;

export default defineConfig({
  site,
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: site ? [sitemap({ filter: (page) => !page.endsWith('/thanks') })] : [],
});
