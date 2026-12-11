# Cambios del kit y qué hacer al actualizar

Cómo traer estos cambios a tu copia está en el manual (capítulo 3.3, apartado «Actualizar tu copia del kit»). Aquí está lo que **cambia cada actualización** y los pasos extra que necesita, además de actualizar el fork.

## Pasos extra: tabla rápida

| Si la actualización toca… | Haz además |
|---|---|
| `studio/` (campos o menú del panel) | `npm run publicar-panel` dentro de la carpeta del kit |
| `package.json` | `npm run instalar` |
| un archivo `.gs` de `modulos/` | Pegar el código nuevo en tu Apps Script y publicar una **Nueva versión** *(solo si usas ese módulo)* |
| variables de entorno nuevas (`.env.example`) | Crearlas en Netlify y hacer **Trigger deploy** *(solo si usas esa función)* |
| solo `web/` | Nada más: Netlify despliega solo |

Tu contenido (textos, imágenes, entradas) vive en Sanity, no en el código: actualizar el kit **no lo borra ni lo cambia**.

---

## 2026-12-10 · SEO avanzado en entradas/páginas, Redirecciones 301 y `lastmod` fiable (`v2026.12.10`)

- **Nuevo:**
  - **Canonical manual** e **imagen para redes sociales (OG / X)** opcionales en la pestaña *3. Google e IA* de entradas del blog y páginas/landings (`studio/schemas/index.ts`, `BaseLayout.astro`, `[slug].astro`, `blog/[slug].astro`).
  - **Redirecciones 301 / 302 en Sanity** (`4. Contacto, buscadores y legal → Redirecciones 301`): al compilar, `web/scripts/redirecciones.mjs` genera `dist/_redirects` para Netlify automáticamente.
  - **Tabla comparativa HTML (`bloqueTabla`)** en el editor de texto enriquecido (entradas, páginas, secciones y catálogo) para comparativas reales en `<table>`.
  - **Autoría E-E-A-T ampliada en entradas del blog:** nuevos campos opcionales **Enlace al perfil del autor/a (`autorUrl`)** y **Foto del autor/a (`autorImagen`)**, visibles en la cabecera del artículo y en `BlogPosting` JSON-LD.
  - **Banner de cookies configurable (`4. Contacto, buscadores y legal → Banner de cookies`):** módulo para activar y editar los textos del aviso compacto de cookies desde Sanity (además de activarse automáticamente si hay GA4, GTM o píxel de Meta).
  - **Textos legales completos editables (`Datos legales`):** nuevos campos opcionales de texto enriquecido para redactar y personalizar `/aviso-legal`, `/privacidad`, `/politica-de-cookies` (página nueva) y `/condiciones` (Términos y condiciones / ToS); si se dejan vacíos, se mantiene el borrador automático.
- **Mejorado:**
  - `web/src/modulos/sitemap.mjs`: consulta `_updatedAt` de Sanity para que `<lastmod>` en `/sitemap-0.xml` refleje la última edición real de cada ruta.
- **Si actualizas:** ejecuta **`npm run publicar-panel`** para que aparezcan los nuevos campos y *Redirecciones 301* en Sanity Studio.

---

## 2026-12-07 · Regla «Sanity primero», `verificar-sanity`, guía Codex/Windows y `FRASES-AGENTE.md` (`v2026.12.07`)

- **Nuevo:**
  - `npm run verificar-sanity` (`scripts/verificar-sanity.mjs`): comprueba que ninguna página o componente de Astro se salta `web/src/lib/contenido.ts` ni mete módulos/textos fijos sin respaldo en Sanity.
  - `FRASES-AGENTE.md`: chuleta rápida con `11` frases listas para copiar y pegar (incluido actualizar desde `upstream`, rescatar código fijo en Astro, cerrar por hoy y retomar otro día).
- **Cambiado:**
  - `AGENTS.md`, `CLAUDE.md` y las skills `arrancar-proyecto` y `redactar-landing` actualizadas con la regla obligatoria **Sanity primero**, protocolo para actualizar forks desde `upstream`, protocolo de **segunda terminal (`+` en VS Code)** + **cuándo cerrar y reabrir `codex`** ante bloqueos de sandbox/antivirus en Windows, prohibición de escribir cachés fuera de la carpeta del proyecto, y cierre seguro por hoy.
  - `scripts/mcp.mjs`: muestra primero los comandos reales de Codex CLI (`codex mcp add sanity --url https://mcp.sanity.io`, `codex mcp add netlify --url https://mcp.netlify.com/mcp`, `codex mcp list`).
- **Si actualizas:** no requiere `npm run publicar-panel` ni `npm run instalar`; basta comprobar `npm run verificar-sanity`.

---

## 2026-12-02 · Rutas actuales de Netlify y activación de Forms (`v2026.12.02`)

- **Cambiado:** actualizadas `GUIA-ALTA.md`, `GUIA-MODULOS.md`, `web/.env.example` y comentarios de funciones a la interfaz actual de Netlify (**Add new project**, **Project configuration → Environment variables**, **Developer settings → Build hooks**, **Domain management** y activación inicial de **Forms → Enable form detection**).
- **Si actualizas:** no requiere `npm run publicar-panel`, ni `npm run instalar`, ni variables nuevas.

---

## 2026-11-30 · La skill de auditoría de landing pasa a llamarse `auditar-conversion-landing`

- **Cambiado:** la skill `landing-page-conversion-audit` se llama ahora **`auditar-conversion-landing`** (carpetas `.agents/skills/` y `.claude/skills/`), igual que el resto de skills del curso. Lo mismo con `web-quality-audit`, que pasa a llamarse **`auditar-calidad-web`** (y `npm run auditar` apunta ya a la carpeta nueva). Hace lo mismo; solo cambia el nombre. `interpretar-resultados` ya apunta al nombre nuevo.
- **Si actualizas:** `git pull` trae la carpeta nueva, pero tu copia **conserva la carpeta antigua** `landing-page-conversion-audit` (y la de `web-quality-audit`) si no las has tocado. Puedes **borrarlas** en `.agents/skills/` y `.claude/skills/` sin perder nada, porque la nueva la sustituye. Si la dejas, tu agente verá dos skills iguales con nombres distintos. Si la habías editado, copia tus cambios a la nueva antes de borrarla.
- No requiere `npm run publicar-panel`, ni `npm run instalar`, ni variables nuevas.

---

## 2026-11-27 · Skills de marketing integradas, arranque guiado para Windows y flujo con VS Code + CLI

- **Nuevo:** integradas las **13 skills del curso** en `.agents/skills/` (para **Codex CLI** y **Antigravity CLI**) y `.claude/skills/` (para **Claude Code**), incluyendo **`arrancar-proyecto`** (instalación/diagnóstico Windows con antivirus y permisos, pregunta inicial *real vs. ficticio* sin abrumar, y extracción de CSS/tokens desde web propia o de referencia) junto a `plantillas/memoria-negocio.md`, `npm run diagnosticar` (`scripts/diagnostico.mjs`) y `npm run auditar` (auditoría HTML multiplataforma en Node.js para la Sesión 8, sin `bash` ni `jq`).
- **Cambiado:** `AGENTS.md`, `CLAUDE.md`, `README.md`, `GUIA-ALTA.md` y `scripts/empezar.mjs` actualizados para detectar OneDrive, errores `EPERM`/`EBUSY`/`EACCES` (antivirus/permisos) y reflejar el flujo completo en Visual Studio Code (vincular GitHub por HTTPS sin clave SSH, Fork + `git clone`, CLI opcional y arranque local). No requiere pasos extra si ya tienes tu web desplegada y no usas las skills en terminal.

## 2026-11-22 · Bloque de reseñas y perfiles verificados + MCPs opcionales sin Google Cloud

- **Nuevo:** apartado **Reseñas y perfiles verificados** en *1. Mi negocio y portada* (`Resenas.astro`), con sellos hacia perfiles públicos (**Google Maps, ProvenExpert, Trustpilot, LinkedIn, Doctoralia, Habitissimo…**), botón para dejar reseña, tarjetas de reseñas reales con enlace a la fuente e integración en `sameAs` (JSON-LD) y `/llms.txt`. Viene apagado por defecto.
  - **Obligatorio si actualizas:** `npm run publicar-panel` (aparece el apartado nuevo en el grupo 1 del panel).
- **Nuevo *(opcional, solo agentes de código)*:** `.mcp.json.example` y comando `npm run mcp` para activar con un clic los MCPs que no requieren Google Cloud (**Sanity**, **Netlify** y **Playwright**). Nada que hacer si no usas agente.

## 2026-11-21 · Módulos opcionales y comando `configurar`

- **Nuevo: consulta por WhatsApp + hoja de Google** y **reservas con Google Calendar** (apagados por defecto). Guía: `GUIA-MODULOS.md`.
  - **Obligatorio si actualizas:** `npm run publicar-panel` (aparecen dos apartados nuevos en *4. Contacto, buscadores y legal*).
  - Solo si los quieres usar: crear el script de Apps Script, las variables `APPS_SCRIPT_URL`, `APPS_SCRIPT_TOKEN`, `RESERVAS_SCRIPT_URL`, `RESERVAS_SCRIPT_TOKEN` en Netlify y activarlos en el panel.
- **Nuevo:** `npm run configurar` escribe `studio/.env` y `web/.env` preguntando tu Project ID. No cambia nada si ya los tienes.
- **Nuevo:** IndexNow opcional (`INDEXNOW_KEY`). Nada que hacer si no lo usas.
- Mejoras en las guías de alta (`GUIA-ALTA.md`, Windows y Mac).

## 2026-11-20 · Subpáginas y landings, `/enlaces`, evento Lead y Meta CAPI

- **Nuevo:** subpáginas/landings, página `/enlaces`, evento *Lead* y Meta CAPI opcional.
  - **Obligatorio si actualizas:** `npm run publicar-panel` (campos nuevos en el panel).
- Nuevo `AGENTS.md` y `CLAUDE.md` para personalizar con un agente de código.

## 2026-11-19 y anteriores · Blog, SEO y utilidades

- Blog con galerías, categorías, etiquetas y comentarios moderados; GTM, botones para compartir, plantillas de entrada y calendario editorial.
  - Si actualizas desde una versión anterior: `npm run publicar-panel`.

---

*Cómo añadir una entrada (para quien mantiene el kit):* una por fecha, con **Nuevo / Cambiado / Corregido** y, siempre, qué paso extra tiene el alumnado. Si el cambio toca `studio/`, un `.gs` o variables, dilo en la primera línea.
