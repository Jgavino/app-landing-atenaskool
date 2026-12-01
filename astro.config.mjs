// @ts-check
import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Landing de AtenaSkool (atenaskool.com): sitio estático, sin depender de un proveedor de hosting.
// Los planes se leen de la base al compilar. SITIO_URL cambia el dominio solo si hace falta (por ejemplo, en una vista previa).
const site = process.env.SITIO_URL ?? 'https://atenaskool.com';
export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'never',
  build: { inlineStylesheets: 'auto', format: 'file' },
  integrations: [sitemap()],
  env: {
    schema: {
      // Solo al compilar: nunca llegan al navegador
      ATENASKOOL_SUPABASE_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
      ATENASKOOL_SUPABASE_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
