import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

// link previews need a full address; Vercel gives the production domain at build time
const SITE_URL = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'portfolio-roma-45c6.vercel.app'}`;

// messengers cache the preview image by its address, so a new picture needs a new one
const OG_VERSION = createHash('md5').update(readFileSync(new URL('./public/og.jpg', import.meta.url))).digest('hex').slice(0, 8);

export default defineConfig({
  plugins: [react(), {name: 'site-url', transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', SITE_URL).replace('/og.jpg"', `/og.jpg?v=${OG_VERSION}"`)}],
  base: './',
});
