# Instrucciones para agentes de código y marketing (`kit-negocio`)

Este repositorio es la base unificada del curso (`COMM0006` / `IFCT029PO`): integra las **12 skills de marketing del curso**, la plantilla de memoria del negocio (`plantillas/memoria-negocio.md`) y la web estática en **Astro** (`web/`) conectada a un panel de contenidos en **Sanity Studio** (`studio/`) y desplegada en **Netlify**.

## 0. Protocolo de primer arranque y skills de marketing

- **Disparador de arranque inicial:** si el usuario pide *"Instálame el repo para empezar a construir el proyecto"*, *"instálame el repo"*, *"arranca el proyecto"* o reporta errores de `npm` / permisos / antivirus al empezar, sigue obligatoriamente la skill **`arrancar-proyecto`** (`.agents/skills/arrancar-proyecto/SKILL.md` o `.claude/skills/arrancar-proyecto/SKILL.md`):
  1. Ejecuta `node scripts/diagnostico.mjs`, resuelve bloqueos de Windows/antivirus/OneDrive/PowerShell/Mac y ejecuta `npm run instalar`.
  2. **Pregunta #1 obligatoria y sin abrumar:** pregunta primero **solo** si el proyecto es **real o ficticio/de ejemplo** (en proyectos ficticios o arranque inicial, evita cuestionarios largos).
  3. **Diseño y tokens CSS:** pregunta si tiene **web propia o webs de referencia** para extraer paleta, tipografía y tokens CSS (`web/src/styles/` + `web/src/data/negocio.json`) y construir la primera versión visible en `http://localhost:4321`.
- **Comprobación de carpeta (antes de ejecutar nada en cada sesión):** los comandos y las skills solo funcionan desde la **raíz del kit**, la carpeta `kit-negocio-web` que contiene `package.json`, `web/` y `studio/`. Comprueba en qué carpeta estás:
  - Si estás en `web/` o `studio/`, vuelve a la raíz (`cd ..`) antes de ejecutar `npm run …`.
  - Si no estás dentro del kit (por ejemplo en `proyectos`, en la carpeta del usuario o en el escritorio), **no ejecutes `npm`, no instales nada ni crees archivos**. Dile al alumno, en español sencillo: «Estás en una carpeta que no es tu proyecto. En Visual Studio Code ve a *Archivo → Abrir carpeta…*, elige `kit-negocio-web`, abre una terminal nueva y vuelve a abrirme desde ahí».
  - Si el alumno pregunta en qué carpeta estás, respóndelo con la ruta completa.
- **Bloqueos en Windows, «ultra protección» (sandbox) y uso de la segunda terminal (especialmente en Codex CLI):**
  - El alumno **no es técnico**. En Windows, Codex CLI suele trabajar encerrado dentro de la carpeta del proyecto (sin poder salir del directorio, ni descargar dependencias de `npm`, ni lanzar comandos externos de **Netlify** / **Sanity** / red).
  - Si un comando falla por permisos, antivirus, bloqueo de red o protección de carpeta (`EPERM`, `EBUSY`, *operation not permitted*, *sandbox*), **no reintentes a ciegas**. Explícaselo siempre con estos **4 puntos claros**:
    1. **Por qué ha pasado (sin jerga):** ej. *«Codex trabaja dentro de una caja cerrada por seguridad y Windows no le deja instalar dependencias / conectar con Netlify desde aquí.»*
    2. **Qué ventana abrir (Terminal 2):** *«Sin perder este chat, pulsa el botón **`+`** arriba a la derecha del panel inferior de Visual Studio Code para abrir **otra terminal**. Comprueba que al final de la ruta pone `kit-negocio-web` (si estás en otra subcarpeta, escribe `cd ..`).»*
    3. **Comando exacto para copiar y pegar** en esa segunda terminal + **qué verá si va bien** (ej. *«si termina sin líneas `ERR` en rojo, ya está instalado»*).
    4. **Cuándo cerrar para aplicar lo instalado:** avísale expresamente cuando tenga que cerrar una ventana o reiniciar el agente:
       - Tras instalar dependencias (`npm run instalar`), cambiar permisos/Node/`PATH` o añadir MCPs: *«Cuando acabe esa segunda terminal, **cierra la terminal donde está `codex` (icono de papelera o `Ctrl + C` dos veces) y vuelve a escribir `codex`** en una terminal nueva para que vea lo recién instalado.»*
       - Para servidores en local (`npm run empezar`): avisa de que esa terminal se queda ocupada manteniendo la web encendida (`Ctrl + C` para cerrarla cuando termine).
  - **MCPs de Sanity y Netlify en Codex CLI:** `.mcp.json` sirve para Claude Code/Cursor, pero en **Codex CLI** los MCP remotos se añaden en la **segunda terminal** con estos comandos exactos:
    - `codex mcp add sanity --url https://mcp.sanity.io`
    - `codex mcp add netlify --url https://mcp.netlify.com/mcp`
    - `codex mcp list` *(luego cerrar y volver a abrir `codex` para activarlos).*
- **Dónde están las skills (13 en total):**
  - `.agents/skills/` *(descubrimiento automático en **Codex CLI** y **Antigravity CLI**)*
  - `.claude/skills/` *(descubrimiento automático en **Claude Code**)*
- **Memoria del negocio (`MEMORIA.md`):** antes de ejecutar cualquier skill de estrategia, redacción o auditoría, lee `MEMORIA.md` en la raíz del proyecto (si no existe, créala copiando `plantillas/memoria-negocio.md`).
- **Ficha operativa del alumno:** es un documento aparte, fuera del proyecto, con correos de acceso, estado del segundo factor y métodos de recuperación. No la pidas, no la leas ni la copies a `MEMORIA.md`; si el alumno necesita apoyo con ella, que te cuente solo lo que quiera, sin datos de acceso.
- **Reglas de rigor y privacidad:**
  - Separa siempre **declarado**, **evidencia** (con fuente y fecha), **inferencia** e **hipótesis**. Nunca inventes cifras, precios, reseñas, certificaciones ni conversaciones reales.
  - Nunca introduzcas datos personales reales de clientes ni secretos (`.env`, tokens, build hooks) en prompts o archivos públicos.
  - **Doble modo sobre Sanity Studio:** si el MCP de Sanity (`npm run mcp`) está activo, lee antes los documentos actuales, pide confirmación antes de escribir y guarda **solo borradores (`drafts.*`)** respetando los 13 *singletons* sin publicar ni borrar nada sin permiso; si no hay MCP, entrega los textos listos para copiar y pegar con su ruta exacta en Sanity Studio.

## 1. Mapa del proyecto

- `web/src/lib/contenido.ts`: **única puerta de entrada al contenido**. Lee de Sanity cuando existe `SANITY_PROJECT_ID` y usa `web/src/data/negocio.json` como respaldo local. Ningún componente ni página `.astro` debe consultar a Sanity directamente.
- `web/src/data/negocio.json`: datos de ejemplo y fuente de tipos TypeScript (`Contenido`).
- `web/src/layouts/BaseLayout.astro`: cabecera HTML, SEO/Open Graph, variables CSS de color (`--principal`, `--oscuro`, `--suave`), `data-estilo` y carga condicional de `Consentimiento.astro`.
- `web/src/styles/`: `global.css` (base y estilo `clasico`), `moderno.css` (`[data-estilo="moderno"]`) y `editorial.css` (`[data-estilo="editorial"]`).
- `web/src/components/` y `web/src/pages/`: componentes y rutas estáticas (portada con `Resenas.astro` para reseñas y perfiles verificados en Google/ProvenExpert/Trustpilot/LinkedIn/directorios, blog, catálogo, legales, `/rss.xml`, `/llms.txt`, `/robots.txt`).
- `web/netlify/functions/suscribir.mjs`: función serverless de newsletter conectada a Brevo.
- `web/netlify/functions/consulta-whatsapp.mjs` y `modulos/consulta-whatsapp/apps-script.gs`: módulo opcional de consulta por WhatsApp que guarda en una hoja de Google (`ConsultaWhatsapp.astro`; guía en `GUIA-MODULOS.md`).
- `web/netlify/functions/reservas.mjs` y `modulos/reservas/apps-script.gs`: módulo opcional de reservas con Google Calendar y cálculo de precio según duración (`Reservas.astro`; guía en `GUIA-MODULOS.md`). `reservas.mjs` lee la configuración del singleton `reservas` de Sanity en cada petición y calcula el precio en servidor (el navegador no manda el precio); el script de Apps Script calcula los huecos (paso de 30 min, `PASO_MINUTOS`) y crea el evento bajo `LockService`. Si cambias los campos del singleton `reservas`, sincroniza también `POR_DEFECTO` en `reservas.mjs`.
- `studio/schemas/index.ts`: definición de todos los tipos y campos editables de Sanity (`singletons` y colecciones).
- `studio/sanity.config.ts`: menú del panel, idioma español, bloqueo de borrado en `singletons` y plantillas de creación (`templates`).
- `scripts/`: `empezar.mjs`, `configurar.mjs` (escribe `studio/.env` y `web/.env` a partir del Project ID y ofrece iniciar sesión en Sanity, cargar la semilla y publicar el panel), `mcp.mjs` (crea `.mcp.json` opcional a partir de `.mcp.json.example` con los MCPs sin Google Cloud: Sanity, Netlify y Playwright), `panel.mjs` (`semilla` y `publicar`) y `semilla.mjs` (genera `studio/semilla.ndjson` a partir de `web/src/data/negocio.json`).
- `CAMBIOS.md`: historial de cambios del kit y pasos extra obligatorios al actualizar un fork (`npm run publicar-panel`, `npm run instalar`, pegar `.gs` en Apps Script o variables en Netlify).

## 2. Regla de Oro · Sanity primero (PROHIBIDO saltarse Sanity en Astro)

Todo módulo, bloque de texto, imagen, página o interruptor `mostrar` que el alumno pueda querer cambiar en su negocio **debe ser editable desde Sanity Studio**. **Queda prohibido** crear secciones, páginas `.astro` o textos de negocio escritos a mano dentro de `web/src/` sin pasar por `studio/schemas/index.ts` → `web/src/lib/contenido.ts`.

### Filtro obligatorio en 3 pasos antes de tocar código

1. **¿Ya existe en Sanity Studio?** Antes de editar Astro, comprueba `studio/schemas/index.ts`:
   - Bloque nuevo en portada → usa la colección **`seccion`** (`despues-servicios`, `despues-sobre`, `antes-contacto`).
   - Nueva subpágina o landing → usa la colección **`pagina`** (`/[slug]`).
   - Servicios, FAQs, reseñas, `/enlaces`, blog, catálogo, WhatsApp, reservas o newsletter → **ya existen en Sanity**.
   - **Si ya existe en Sanity:** **NO edites `.astro` ni `web/src/data/negocio.json`**. Usa Sanity MCP (guardando en `drafts.*` tras pedir confirmación) o entrega los textos y la ruta exacta de Sanity Studio al usuario. *(Nota crítica: en cuanto el proyecto tiene `SANITY_PROJECT_ID`, `web/src/lib/contenido.ts` **ignora `negocio.json`** y lee Sanity.)*
2. **¿Es un cambio puramente visual/CSS?** *(colores, tipografía, espaciado, disposición CSS, orden fijo en `index.astro`)*:
   - Edita únicamente en `web/src/styles/` o las clases/estructura visual de componentes existentes, manteniendo intacta su lectura desde `getContenido()`, **sin meter textos de negocio ni módulos fijos nuevos en `.astro`**.
   - Respeta siempre los 3 estilos (`clasico`, `moderno`, `editorial`) y el diseño móvil.
   - No añadas librerías externas pesadas ni scripts de seguimiento fuera de `Consentimiento.astro`.
3. **¿Pide un campo o módulo genuinamente nuevo que NO existe en `studio/schemas/index.ts`?** *(sincronía completa de Sanity hacia Astro)*:
   - Actualiza **los 4 sitios en orden** para no romper webs ya publicadas ni dejar nada ineditable en Sanity:
     1. `studio/schemas/index.ts` (tipo o campo nuevo, etiqueta clara en español, `description`, `validation`, e interruptor `mostrar` si es un módulo activable; si es tipo nuevo, añádelo también al menú en `studio/sanity.config.ts`).
     2. `web/src/data/negocio.json` (valor por defecto seguro).
     3. `web/src/lib/contenido.ts` (proyección en la consulta GROQ y normalización segura si el documento en Sanity aún no tiene ese campo).
     4. Componente o página en `web/src/` leyendo **únicamente** desde `getContenido()` (o por `Astro.props` desde otro componente conectado a `contenido.ts`).
   - Si procede, regenera la semilla con `npm run semilla` (`node scripts/panel.mjs semilla`) y documenta el cambio en `GUIA-PANEL.md`.

### Si ya hay código en Astro desconectado de Sanity (rescate)
Si ves páginas o componentes en `web/src/` con textos o bloques fijos que no pasan por `contenido.ts`, migra primero ese contenido a Sanity (usando `seccion`/`pagina` o creando su esquema en `studio/schemas/index.ts` + `contenido.ts`), compila ambos paquetes, pasa `npm run verificar-sanity` y ejecuta `npm run publicar-panel`.

4. **Si cambias plantillas o estructura del panel (`studio/sanity.config.ts`):**
   - Genera `_key` únicos en cualquier bloque Portable Text o elemento de array dentro de `templates`.
5. **Privacidad y secretos:**
   - Nunca leas, modifiques ni incluyas en git archivos `.env`, `studio/.env`, `web/.env` ni credenciales (`BREVO_API_KEY`, build hooks).
   - Cualquier script de analítica o píxel debe ejecutarse únicamente tras aceptar el banner en `Consentimiento.astro` y reflejarse en `web/src/pages/privacidad.astro` y `Footer.astro`.

## 3. Verificación obligatoria antes de terminar

Ejecuta siempre desde la raíz del kit (donde están `package.json`, `web/` y `studio/`):

- **Siempre que toques `web/` o `studio/`:** `npm run verificar-sanity` (comprueba que ninguna página o componente de Astro se salta `web/src/lib/contenido.ts`).
- Si tocaste `web/`: `npm run build` (debe generar `web/dist/` sin errores).
- Si tocaste `studio/`: `npm --prefix studio run build -- --yes` (debe compilar Sanity Studio sin errores).
- Recuerda avisar al usuario (o ejecutar si procede) lo necesario para verlo en producción:
  - Cambios en `web/`: `git commit` + `git push` a `main` (Netlify redespliega).
  - Cambios en `studio/`: ejecutar **`npm run publicar-panel`** dentro de la raíz del kit para que los nuevos campos o módulos aparezcan en su Sanity Studio en línea.

## 4. Cómo actualizar el kit desde el repositorio original (`desdequeteperdi/kit-negocio-web`)

En el clon del alumno, `origin` apunta normalmente a **su propio fork**, no al repositorio original. Por eso, si el alumno pide *«actualiza el kit desde origen / desde el repositorio original»*:

1. **Comprueba `git status`:** si hay cambios locales sin guardar, avisa antes de mezclar nada y no borres trabajo suyo.
2. **Comprueba `git remote -v`:** si no existe un remoto `upstream` (y `origin` no apunta a `desdequeteperdi/kit-negocio-web`), añádelo: `git remote add upstream https://github.com/desdequeteperdi/kit-negocio-web.git` *(si prefiere usar la web de GitHub, dile primero que pulse **Sync fork → Update branch** en su fork y después ejecutas `git pull`)*.
3. **Trae y mezcla sin destruir:** ejecuta `git fetch upstream` y `git merge upstream/main` (nunca `reset --hard` ni `Discard commits`). Si hay conflictos, detente y explícaselo con calma.
4. **Sube a su fork y revisa `CAMBIOS.md`:** ejecuta `git push origin main`, lee `CAMBIOS.md` y lanza lo que corresponda (`npm run instalar` si cambió `package.json`, **`npm run publicar-panel`** si cambió `studio/`, `npm run verificar-sanity` y `npm run build`).

## 5. Dejar el proyecto por hoy y volver mañana *(y prohibición de cachés externas)*

- **Prohibido escribir fuera de `kit-negocio-web`:** nunca intentes guardar notas de sesión, memoria ni archivos de caché fuera de la carpeta del proyecto (en Windows con Codex da errores de permisos). Toda nota de continuidad se guarda **únicamente en `MEMORIA.md`** (dentro de la raíz) o en `CALENDARIO-EDITORIAL.md`, nunca en rutas externas ni en la Ficha operativa.
- **Cuando el alumno diga «dejamos el proyecto por hoy» / «paramos por hoy»:**
  1. Comprueba `npm run verificar-sanity` y `git status` (avisa si quedaron cambios sin guardar o sin subir a GitHub).
  2. Recuérdale qué dejó solo en **Borrador** en Sanity Studio frente a lo que ya pulsó **Publish**.
  3. Resume en **3 líneas** qué se hizo y cuál es el primer paso al volver (guardándolo al final de `MEMORIA.md` solo dentro de esta carpeta si lo pide).
  4. Indícale paso a paso cómo cerrar sin dejar procesos colgados en Windows:
     - En la terminal del servidor local (`npm run empezar`): pulsar `Ctrl + C` (si pregunta `¿Desea terminar el trabajo por lotes (S/N)?`, escribir `S` y pulsar `Enter`).
     - Cerrar `codex` (escribir `/exit` o pulsar `Ctrl + C` dos veces) antes de cerrar Visual Studio Code.
- **Cuando vuelva otro día («seguimos» / «volvemos al proyecto»):**
  1. Confirma primero que está dentro de `kit-negocio-web` (y recuérdale abrir `npm run empezar` en otra terminal si quiere ver `http://localhost:4321`).
  2. Lee `MEMORIA.md` y `git status` para resumir en 3 líneas dónde se quedó y proponer el siguiente paso concreto.
