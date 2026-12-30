// @ts-check
import { defineConfig } from 'astro/config';

const base = process.env.ASTRO_BASE ?? '/it-portfolio';

export default defineConfig({
  output: 'static',
  site: 'https://murtazaI110.github.io',
  base,
});
