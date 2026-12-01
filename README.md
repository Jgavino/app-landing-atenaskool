# AtenaSkool · Landing

Sitio público de AtenaSkool (atenaskool.com), el software de gestión escolar de **HCO Company**. Astro 7 con render en el
servidor (Vercel): los planes y precios se leen en vivo de la base (`publico_planes` en
[`bd-saas-atenaskool`](https://github.com/Jgavino/bd-saas-atenaskool)) y quedan 5 minutos en caché. Si la base no responde,
se muestran los planes base de `src/lib/planes.ts`.

## Desarrollo

```bash
npm install
ATENASKOOL_SUPABASE_URL=http://localhost:54321 ATENASKOOL_SUPABASE_KEY=dev-anon-key npm run dev   # con la API local
npm test        # pruebas de los planes
npm run build
```

Variables (solo servidor): `ATENASKOOL_SUPABASE_URL`, `ATENASKOOL_SUPABASE_KEY` y opcionalmente `SITIO_URL`.
Contacto y redes en `src/data/sitio.ts`. Las capturas de `public/producto` salen de la app con datos de demostración.

Ramas: `[tipo]/[DDMM-HHMI-YYYY]-[descripcion]` → `develop` → `main`.
