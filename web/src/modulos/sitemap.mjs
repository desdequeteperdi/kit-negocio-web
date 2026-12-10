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

const aIso = (f) => {
  if (!f) return null;
  const d = new Date(f);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};

const fechaMasReciente = (...fechas) => {
  let max = null;
  for (const f of fechas) {
    const iso = aIso(f);
    if (iso && (!max || iso > max)) max = iso;
  }
  return max;
};

async function obtenerEstadoSitemap() {
  const local = leerDatosLocales();
  let publicarSitemap = local?.buscadores?.publicarSitemap !== false;
  const rutasNoindex = new Set();
  const fechasPorRuta = new Map();
  const guardarFecha = (ruta, ...fechas) => {
    const iso = fechaMasReciente(...fechas);
    if (iso) fechasPorRuta.set(ruta, iso);
  };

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
        "enlaces": *[_id == "enlaces"][0]{noindex, _updatedAt},
        "legal": *[_id == "legal"][0]._updatedAt,
        "blogAjustes": *[_id == "blogAjustes"][0]._updatedAt,
        "catalogoAjustes": *[_id == "catalogoAjustes"][0]._updatedAt,
        "portadaBase": *[_id in ["negocio", "portada", "sobre", "resenas", "contacto"] || _type in ["servicio", "pregunta", "seccion"]]._updatedAt,
        "entradas": *[_type == "entrada" && defined(slug.current)]{"slug": slug.current, noindex, fecha, actualizada, _updatedAt},
        "paginas": *[_type == "pagina" && defined(slug.current)]{"slug": slug.current, noindex, _updatedAt},
        "categorias": *[_type == "categoria" && defined(slug.current)]{"slug": slug.current, _updatedAt},
        "productos": *[_type == "producto" && defined(slug.current) && defined(categoria->slug.current)]{"slug": slug.current, "cat": categoria->slug.current, _updatedAt}
      }`);

      if (typeof res?.publicarSitemap === 'boolean') {
        publicarSitemap = res.publicarSitemap;
      }
      if (res?.enlaces?.noindex === true) {
        rutasNoindex.add('/enlaces');
      }
      guardarFecha('/enlaces', res?.enlaces?._updatedAt);
      guardarFecha('/aviso-legal', res?.legal);
      guardarFecha('/privacidad', res?.legal);
      guardarFecha('/', ...(res?.portadaBase ?? []));

      const fechasEntradas = [];
      for (const e of res?.entradas ?? []) {
        const ruta = `/blog/${e.slug}`;
        if (e.noindex === true) rutasNoindex.add(ruta);
        const f = fechaMasReciente(e.actualizada, e.fecha, e._updatedAt);
        if (f) {
          fechasPorRuta.set(ruta, f);
          fechasEntradas.push(f);
        }
      }
      guardarFecha('/blog', res?.blogAjustes, ...fechasEntradas);

      for (const p of res?.paginas ?? []) {
        const ruta = `/${p.slug}`;
        if (p.noindex === true) rutasNoindex.add(ruta);
        guardarFecha(ruta, p._updatedAt);
      }
      const fechasProductos = [];
      for (const c of res?.categorias ?? []) {
        guardarFecha(`/catalogo/${c.slug}`, c._updatedAt);
      }
      for (const p of res?.productos ?? []) {
        guardarFecha(`/catalogo/${p.cat}/${p.slug}`, p._updatedAt);
        if (p._updatedAt) fechasProductos.push(p._updatedAt);
      }
      guardarFecha('/catalogo', res?.catalogoAjustes, ...fechasProductos);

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
