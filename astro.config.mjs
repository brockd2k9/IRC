import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// SITE_URL must be the final production domain so canonical URLs,
// Open Graph tags and the sitemap are correct.
const site = process.env.SITE_URL || 'https://www.innovatorracecars.com';

export default defineConfig({
  site,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [
    sitemap({
      filter: (page) => !/\/(login|shop\/cart|admin)\//.test(page),
    }),
  ],
});
