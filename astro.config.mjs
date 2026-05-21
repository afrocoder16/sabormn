// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://afrocoder16.github.io',
  base: '/sabormn',
  vite: {
    plugins: [tailwindcss()]
  }
});