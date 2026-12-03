import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { codeFrame } from './src/lib/code-frame.mjs';

export default defineConfig({
  site: 'https://sathishkumar5115.github.io',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (page) => !page.endsWith('/now/') })],
  markdown: {
    // css-variables: every token colour is a CSS variable, so code follows the site theme (Tech Spec v7, 6.7).
    shikiConfig: { theme: 'css-variables', transformers: [codeFrame] },
  },
});
