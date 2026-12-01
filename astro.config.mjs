// @ts-check
import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

// Landing de AtenaSkool (atenaskool.com): renderizada en el servidor (Vercel), para mostrar los planes
// vigentes de la base. SITIO_URL cambia el dominio solo si hace falta (por ejemplo, en una vista previa).
const site = process.env.SITIO_URL ?? 'https://atenaskool.com';
export default defineConfig({
  site,
  output: 'server',
  adapter: vercel(),
  trailingSlash: 'never',
  // La portada se arma en el servidor: el sitemap la recibe explícita
  integrations: [sitemap({ customPages: [`${site}/`] })],
  build: { inlineStylesheets: 'auto' },
  env: {
    schema: {
      // Solo en el servidor: nunca llegan al navegador
      ATENASKOOL_SUPABASE_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
      ATENASKOOL_SUPABASE_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
