import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://mountech.com.np',
  trailingSlash: 'never',
  // consulting.html is served as /consulting (cleanUrls in vercel.json)
  build: { format: 'file', inlineStylesheets: 'always' },
  integrations: [sitemap()],
  devToolbar: { enabled: false },
});
