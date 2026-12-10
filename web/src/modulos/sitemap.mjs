// Módulo de generación del mapa del sitio (/sitemap-index.xml y /sitemap-0.xml).
// Usa @astrojs/sitemap al compilar (`npm run build` / Netlify). En `npm run dev` no se genera:
// para verlo en local ejecuta `npm run build` y luego `npm run preview`.
import { readFileSync } from 'node:fs';
import { createClient } from '@sanity/client';
import sitemap from '@astrojs/sitemap';

const RUTAS_EXCLUIDAS = /\/(gracias|newsletter-gracias|newsletter-error|404|condiciones)\/?$/;

function leerDatosLocales() {
  try {
    const ruta = new URL('../data/negocio.json', import.meta.url);
    return JSON.parse(readFileSync(ruta, 'utf8'));
  } catch {
    return {};
  }
}

async function obtenerEstadoSitemap() {
  const local = leerDatosLocales();
  let publicarSitemap = local?.buscadores?.publicarSitemap !== false;
  const rutasNoindex = new Set();
  const fechasPorRuta = new Map();

  const projectId = process.env.SANITY_PROJECT_ID;
  if (projectId) {
    try {
      const client = createClient({
        projectId,
        dataset: process.env.SANITY_DATASET || 'production',
        apiVersion: '2025-01-01',
        useCdn: false,
        token: process.env.SANITY_API_TOKEN || undefined,
      });
      const res = await client.fetch(`{
        "publicarSitemap": *[_id == "buscadores"][0].publicarSitemap,
        "enlacesNoindex": *[_id == "enlaces"][0].noindex,
        "entradas": *[_type == "entrada" && defined(slug.current)]{"slug": slug.current, noindex, fecha, actualizada},
        "paginas": *[_type == "pagina" && defined(slug.current)]{"slug": slug.current, noindex}
      }`);

      if (typeof res?.publicarSitemap === 'boolean') {
        publicarSitemap = res.publicarSitemap;
      }
      if (res?.enlacesNoindex === true) {
        rutasNoindex.add('/enlaces');
      }
      for (const e of res?.entradas ?? []) {
        const ruta = `/blog/${e.slug}`;
        if (e.noindex === true) rutasNoindex.add(ruta);
        const fecha = e.actualizada || e.fecha;
        if (fecha) fechasPorRuta.set(ruta, new Date(fecha).toISOString());
      }
      for (const p of res?.paginas ?? []) {
        if (p.noindex === true) rutasNoindex.add(`/${p.slug}`);
      }
      return { publicarSitemap, rutasNoindex, fechasPorRuta };
    } catch {
      // Si Sanity falla en tiempo de configuración, seguimos con los datos locales.
    }
  }

  for (const e of local?.blog?.entradas ?? []) {
    if (!e?.slug) continue;
    const ruta = `/blog/${e.slug}`;
    if (e.noindex === true) rutasNoindex.add(ruta);
    const fecha = e.actualizada || e.fecha;
    if (fecha) fechasPorRuta.set(ruta, new Date(fecha).toISOString());
  }
  for (const p of local?.paginas ?? []) {
    if (p?.slug && p.noindex === true) rutasNoindex.add(`/${p.slug}`);
  }
  if (local?.enlaces?.noindex === true) {
    rutasNoindex.add('/enlaces');
  }

  return { publicarSitemap, rutasNoindex, fechasPorRuta };
}

function prioridadYPeriodo(pathname) {
  const limpio = pathname.replace(/\/$/, '') || '/';
  if (limpio === '/') return { priority: 1.0, changefreq: 'weekly' };
  if (limpio === '/blog' || limpio === '/catalogo') return { priority: 0.9, changefreq: 'weekly' };
  if (limpio === '/aviso-legal' || limpio === '/privacidad') return { priority: 0.3, changefreq: 'yearly' };
  if (limpio.startsWith('/blog/categoria/') || limpio.startsWith('/blog/etiqueta/') || limpio === '/enlaces') {
    return { priority: 0.6, changefreq: 'monthly' };
  }
  return { priority: 0.8, changefreq: 'monthly' };
}

export async function crearModuloSitemap() {
  const { publicarSitemap, rutasNoindex, fechasPorRuta } = await obtenerEstadoSitemap();
  if (!publicarSitemap) return null;

  const fechaCompilacion = new Date().toISOString();

  return sitemap({
    filter: (url) => {
      if (RUTAS_EXCLUIDAS.test(url)) return false;
      const pathname = new URL(url).pathname.replace(/\/$/, '') || '/';
      return !rutasNoindex.has(pathname);
    },
    serialize: (item) => {
      const pathname = new URL(item.url).pathname.replace(/\/$/, '') || '/';
      const { priority, changefreq } = prioridadYPeriodo(pathname);
      return {
        ...item,
        lastmod: fechasPorRuta.get(pathname) ?? fechaCompilacion,
        changefreq,
        priority,
      };
    },
  });
}
