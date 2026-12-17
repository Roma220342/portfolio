import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

// link previews need a full address; Vercel gives the production domain at build time
const SITE_URL = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'portfolio-roma-45c6.vercel.app'}`;

export default defineConfig({
  plugins: [react(), {name: 'site-url', transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', SITE_URL)}],
  base: './',
});
