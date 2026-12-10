import type { APIRoute } from 'astro';
import { getContenido } from '../lib/contenido';

export const GET: APIRoute = async ({ site }) => {
  const c = await getContenido();
  const llms = c.buscadores.publicarLlmsTxt !== false ? `# Resumen para asistentes de IA: ${new URL('llms.txt', site)}\n` : '';
  const sitemap = c.buscadores.publicarSitemap !== false ? `Sitemap: ${new URL('sitemap-index.xml', site)}\n` : '';
  return new Response(`User-agent: *\nAllow: /\n\n${llms}${sitemap}`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
