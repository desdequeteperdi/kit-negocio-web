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

function leerEnvLocal() {
  try {
    const contenido = readFileSync(new URL('../../.env', import.meta.url), 'utf8');
    const env = {};
    for (const linea of contenido.split(/\r?\n/)) {
      const m = linea.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!m) continue;
      env[m[1]] = m[2].replace(/^['"]|['"]$/g, '').trim();
    }
    return env;
  } catch {
    return {};
  }
}

function normalizarRuta(ruta) {
  if (!ruta || typeof ruta !== 'string') return '';
  const limpia = ruta.trim();
  if (!limpia) return '';
  if (/^https?:\/\//i.test(limpia)) {
    try {
      const u = new URL(limpia);
      return (u.pathname.replace(/\/$/, '') || '/') + (u.hash || '');
    } catch {
      return '';
    }
  }
  const conBarra = limpia.startsWith('/') ? limpia : `/${limpia}`;
  const [path, hash] = conBarra.split('#');
  const normPath = path.replace(/\/$/, '') || '/';
  return hash ? `${normPath}#${hash}` : normPath;
}

async function obtenerEstadoSitemap() {
  const local = leerDatosLocales();
  const envLocal = leerEnvLocal();
  const bLocal = local?.buscadores ?? {};
  const config = {
    publicarSitemap: bLocal.publicarSitemap !== false,
    incluirInicio: bLocal.sitemapIncluirInicio !== false,
    incluirBlog: bLocal.sitemapIncluirBlog !== false,
    incluirCatalogo: bLocal.sitemapIncluirCatalogo !== false,
    incluirPaginas: bLocal.sitemapIncluirPaginas !== false,
    incluirEnlaces: bLocal.sitemapIncluirEnlaces !== false,
    incluirLegales: bLocal.sitemapIncluirLegales !== false,
    urlsExtra: Array.isArray(bLocal.sitemapUrlsExtra) ? bLocal.sitemapUrlsExtra : [],
    excluir: new Set((Array.isArray(bLocal.sitemapExcluir) ? bLocal.sitemapExcluir : []).map(normalizarRuta).filter(Boolean)),
  };
  const rutasNoindex = new Set();
  const rutasPaginas = new Set();
  const fechasPorRuta = new Map();
  const guardarFecha = (ruta, ...fechas) => {
    const iso = fechaMasReciente(...fechas);
    if (iso) fechasPorRuta.set(ruta, iso);
  };

  const projectId = process.env.SANITY_PROJECT_ID || envLocal.SANITY_PROJECT_ID;
  if (projectId) {
    try {
      const client = createClient({
        projectId,
        dataset: process.env.SANITY_DATASET || envLocal.SANITY_DATASET || 'production',
        apiVersion: '2025-01-01',
        useCdn: false,
        token: process.env.SANITY_API_TOKEN || envLocal.SANITY_API_TOKEN || undefined,
      });
      const res = await client.fetch(`{
        "buscadores": *[_id == "buscadores"][0]{
          publicarSitemap,
          sitemapIncluirInicio,
          sitemapIncluirBlog,
          sitemapIncluirCatalogo,
          sitemapIncluirPaginas,
          sitemapIncluirEnlaces,
          sitemapIncluirLegales,
          sitemapUrlsExtra,
          sitemapExcluir
        },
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

      const b = res?.buscadores;
      if (b) {
        if (typeof b.publicarSitemap === 'boolean') config.publicarSitemap = b.publicarSitemap;
        if (typeof b.sitemapIncluirInicio === 'boolean') config.incluirInicio = b.sitemapIncluirInicio;
        if (typeof b.sitemapIncluirBlog === 'boolean') config.incluirBlog = b.sitemapIncluirBlog;
        if (typeof b.sitemapIncluirCatalogo === 'boolean') config.incluirCatalogo = b.sitemapIncluirCatalogo;
        if (typeof b.sitemapIncluirPaginas === 'boolean') config.incluirPaginas = b.sitemapIncluirPaginas;
        if (typeof b.sitemapIncluirEnlaces === 'boolean') config.incluirEnlaces = b.sitemapIncluirEnlaces;
        if (typeof b.sitemapIncluirLegales === 'boolean') config.incluirLegales = b.sitemapIncluirLegales;
        if (Array.isArray(b.sitemapUrlsExtra)) config.urlsExtra = b.sitemapUrlsExtra;
        if (Array.isArray(b.sitemapExcluir)) {
          config.excluir = new Set(b.sitemapExcluir.map(normalizarRuta).filter(Boolean));
        }
      }
      if (res?.enlaces?.noindex === true) {
        rutasNoindex.add('/enlaces');
      }
      guardarFecha('/enlaces', res?.enlaces?._updatedAt);
      guardarFecha('/aviso-legal', res?.legal);
      guardarFecha('/privacidad', res?.legal);
      guardarFecha('/politica-de-cookies', res?.legal);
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
        rutasPaginas.add(ruta);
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

      return { config, rutasNoindex, rutasPaginas, fechasPorRuta };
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
    if (!p?.slug) continue;
    const ruta = `/${p.slug}`;
    rutasPaginas.add(ruta);
    if (p.noindex === true) rutasNoindex.add(ruta);
  }
  if (local?.enlaces?.noindex === true) {
    rutasNoindex.add('/enlaces');
  }

  return { config, rutasNoindex, rutasPaginas, fechasPorRuta };
}

function prioridadYPeriodo(pathname) {
  const limpio = pathname.replace(/\/$/, '') || '/';
  if (limpio === '/') return { priority: 1.0, changefreq: 'weekly' };
  if (limpio === '/blog' || limpio === '/catalogo') return { priority: 0.9, changefreq: 'weekly' };
  if (limpio === '/aviso-legal' || limpio === '/privacidad' || limpio === '/politica-de-cookies') {
    return { priority: 0.3, changefreq: 'yearly' };
  }
  if (limpio.startsWith('/blog/categoria/') || limpio.startsWith('/blog/etiqueta/') || limpio === '/enlaces') {
    return { priority: 0.6, changefreq: 'monthly' };
  }
  return { priority: 0.8, changefreq: 'monthly' };
}

export async function crearModuloSitemap(site = 'https://ejemplo.netlify.app') {
  const { config, rutasNoindex, rutasPaginas, fechasPorRuta } = await obtenerEstadoSitemap();
  if (!config.publicarSitemap) return null;

  const base = site.replace(/\/$/, '');
  const customPages = config.urlsExtra
    .map((u) => (typeof u === 'string' ? u.trim() : ''))
    .filter(Boolean)
    .map((u) => (/^https?:\/\//i.test(u) ? u : `${base}${u.startsWith('/') ? u : `/${u}`}`));

  const fechaCompilacion = new Date().toISOString();

  return sitemap({
    customPages,
    filter: (url) => {
      if (RUTAS_EXCLUIDAS.test(url)) return false;
      const u = new URL(url);
      const pathname = u.pathname.replace(/\/$/, '') || '/';
      const rutaCompleta = u.hash ? `${pathname}${u.hash}` : pathname;
      if (rutasNoindex.has(pathname) || config.excluir.has(pathname) || config.excluir.has(rutaCompleta)) return false;
      if (!u.hash) {
        if (!config.incluirInicio && pathname === '/') return false;
        if (!config.incluirBlog && (pathname === '/blog' || pathname.startsWith('/blog/'))) return false;
        if (!config.incluirCatalogo && (pathname === '/catalogo' || pathname.startsWith('/catalogo/'))) return false;
        if (!config.incluirEnlaces && pathname === '/enlaces') return false;
        if (!config.incluirLegales && (pathname === '/aviso-legal' || pathname === '/privacidad' || pathname === '/politica-de-cookies')) return false;
        if (!config.incluirPaginas && rutasPaginas.has(pathname)) return false;
      }
      return true;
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
