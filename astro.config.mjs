import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Set SITE_URL when the domain is chosen. Without it, canonical links and the sitemap are left out.
const site = process.env.SITE_URL;

export default defineConfig({
  site,
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: site ? [sitemap()] : [],
});
