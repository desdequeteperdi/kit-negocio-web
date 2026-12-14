// Comprueba que Astro sigue conectado a Sanity a través de web/src/lib/contenido.ts
// y que no se han creado páginas, módulos o textos fijos saltándose Sanity Studio.
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = process.cwd();
const WEB_SRC = path.join(RAIZ, 'web', 'src');
const CONTENIDO_TS = path.join(WEB_SRC, 'lib', 'contenido.ts');
const SCHEMAS_TS = path.join(RAIZ, 'studio', 'schemas', 'index.ts');

const EXENTOS_COMPONENTES = new Set([
  'CompartirEntrada.astro',
  'Consentimiento.astro',
]);

const EXENTOS_MODULOS = new Set([
  'modulos/sitemap.mjs',
]);

const EXENTOS_PAGINAS = new Set([
  'index.astro',
  '404.astro',
  'gracias.astro',
  'newsletter-error.astro',
  'newsletter-gracias.astro',
]);

function listarArchivos(dir) {
  if (!fs.existsSync(dir)) return [];
  const salida = [];
  for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entrada.name.startsWith('._') || entrada.name === '.DS_Store') continue;
    const completo = path.join(dir, entrada.name);
    if (entrada.isDirectory()) salida.push(...listarArchivos(completo));
    else salida.push(completo);
  }
  return salida;
}

function leer(archivo) {
  return fs.readFileSync(archivo, 'utf8');
}

function tieneSanityConfigurado() {
  for (const ruta of [path.join(RAIZ, 'web', '.env'), path.join(RAIZ, 'studio', '.env')]) {
    if (!fs.existsSync(ruta)) continue;
    const txt = leer(ruta);
    if (/SANITY_PROJECT_ID\s*=\s*["']?[a-z0-9]{4,}/i.test(txt)) return true;
  }
  return false;
}

if (!fs.existsSync(CONTENIDO_TS) || !fs.existsSync(SCHEMAS_TS)) {
  console.error('❌ Ejecuta este comando desde la raíz del kit (donde están package.json, web/ y studio/).');
  process.exit(1);
}

const errores = [];
const avisos = [];

const archivosWeb = listarArchivos(WEB_SRC).filter((f) => /\.(astro|ts|tsx|mjs|js)$/.test(f));

for (const archivo of archivosWeb) {
  const rel = path.relative(WEB_SRC, archivo).replace(/\\/g, '/');
  const txt = leer(archivo);

  if (rel !== 'lib/contenido.ts' && !EXENTOS_MODULOS.has(rel)) {
    if (txt.includes('@sanity/client')) {
      errores.push(`web/src/${rel}: importa @sanity/client directamente. Debe leer solo desde web/src/lib/contenido.ts.`);
    }
    if (/(?:import|from|readFileSync|require)[^\n]*negocio\.json/.test(txt)) {
      errores.push(`web/src/${rel}: lee negocio.json directamente saltándose Sanity. Debe importar getContenido() desde web/src/lib/contenido.ts.`);
    }
  }

  if (archivo.endsWith('.astro')) {
    if (rel.startsWith('pages/')) {
      const base = path.basename(archivo);
      if (!EXENTOS_PAGINAS.has(base) && !/lib\/contenido/.test(txt)) {
        errores.push(
          `web/src/${rel}: página nueva sin conexión a Sanity (lib/contenido). ` +
          `Si es una subpágina o landing, créala en Sanity Studio (colección «pagina», /[slug]) en lugar de crear un .astro fijo; ` +
          `si necesita ruta fija, conéctala a studio/schemas/index.ts + web/src/lib/contenido.ts.`
        );
      }
    } else if (rel.startsWith('components/')) {
      const base = path.basename(archivo);
      const usaContenido = /lib\/contenido/.test(txt);
      const usaProps = /Astro\.props/.test(txt);
      if (!EXENTOS_COMPONENTES.has(base) && !usaContenido && !usaProps) {
        errores.push(
          `web/src/${rel}: componente nuevo desconectado de Sanity (no usa lib/contenido ni recibe datos de Sanity por Astro.props). ` +
          `Para módulos editables sin programar usa «Secciones extra» en Sanity, o añade su esquema en studio/schemas/index.ts -> web/src/lib/contenido.ts -> componente.`
        );
      }
    }
  }
}

// Comprobar que cada documento de studio/schemas/index.ts aparece consultado en web/src/lib/contenido.ts
const schemasTxt = leer(SCHEMAS_TS);
const contenidoTxt = leer(CONTENIDO_TS);
const docMatches = [...schemasTxt.matchAll(/name:\s*['"]([a-zA-Z0-9_]+)['"][^}]*?type:\s*['"]document['"]/g)];

for (const m of docMatches) {
  const nombreDoc = m[1];
  const enGroq = new RegExp(`["']${nombreDoc}["']`).test(contenidoTxt);
  if (!enGroq) {
    avisos.push(
      `studio/schemas/index.ts define el tipo «${nombreDoc}», pero no aparece consultado en web/src/lib/contenido.ts. ` +
      `Revisa si falta conectarlo en GROQ para que se muestre en la web.`
    );
  }
}

if (tieneSanityConfigurado()) {
  console.log('ℹ️  Proyecto con SANITY_PROJECT_ID detectado: los cambios de texto/fotos de negocio deben hacerse en Sanity Studio (no editando negocio.json).');
}

for (const a of avisos) {
  console.warn(`⚠️  ${a}`);
}

if (errores.length > 0) {
  console.error('\n❌ Se han detectado partes de Astro desconectadas de Sanity:\n');
  for (const e of errores) console.error(` - ${e}`);
  console.error('\nRegla del kit: todo módulo o texto editable debe poder cambiarse desde Sanity Studio (studio/schemas/index.ts -> contenido.ts -> .astro).');
  process.exit(1);
}

console.log('✔ Verificación Sanity ↔ Astro correcta: todas las páginas y componentes respetan web/src/lib/contenido.ts.');
