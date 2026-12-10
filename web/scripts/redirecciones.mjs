// Genera dist/_redirects para Netlify a partir de las redirecciones activas en Sanity.
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createClient } from '@sanity/client';

const projectId = process.env.SANITY_PROJECT_ID;
const distDir = join(process.cwd(), 'dist');
if (!projectId || !existsSync(distDir)) process.exit(0);

try {
  const client = createClient({
    projectId,
    dataset: process.env.SANITY_DATASET || 'production',
    apiVersion: '2025-01-01',
    useCdn: false,
    token: process.env.SANITY_API_TOKEN || undefined,
  });
  const filas = await client.fetch(`*[_type == "redireccion" && activa != false]{origen, destino, codigo}`);
  const lineas = (filas ?? [])
    .filter((r) => typeof r?.origen === 'string' && typeof r?.destino === 'string' && /^\/[^\s]*$/.test(r.origen.trim()) && /^(\/|https:\/\/)[^\s]*$/.test(r.destino.trim()))
    .map((r) => `${r.origen.trim()}  ${r.destino.trim()}  ${r.codigo === 302 ? 302 : 301}`);
  if (lineas.length > 0) {
    writeFileSync(join(distDir, '_redirects'), lineas.join('\n') + '\n', 'utf8');
    console.log(`✔ Generadas ${lineas.length} redirecciones en dist/_redirects`);
  }
} catch {
  // No bloqueamos el despliegue si falla la consulta opcional de redirecciones.
}
