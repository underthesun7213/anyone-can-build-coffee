// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

// Cloudflare Workers on the founder's subdomain (ADR-0009). Pages that show cafe
// data are rendered on each request from Supabase; pages without it (About,
// Account, the language picker, 404) are built once (`export const prerender = true`).
export default defineConfig({
  site: 'https://espresso-japan.juha.dev',
  base: '/',
  trailingSlash: 'always',
  output: 'server',
  adapter: cloudflare({ prerenderEnvironment: 'node', imageService: 'passthrough' }),
});
