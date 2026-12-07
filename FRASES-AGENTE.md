# Chuleta rápida · Frases listas para pedirle cosas a tu agente

> **Regla previa:** abre el agente siempre dentro de la carpeta raíz de tu proyecto (`kit-negocio-web`, donde ves `package.json`, `web/` y `studio/`). Si no estás seguro, pregúntale primero *«¿En qué carpeta estás?»*.

| Para qué lo necesitas | Frase exacta que puedes copiar y pegar |
| --- | --- |
| **1. Instalar y arrancar el primer día** | *«Instálame el repo para empezar a construir el proyecto.»* |
| **2. Actualizar tu copia desde el repo original** | *«Lee `AGENTS.md`. Actualiza mi kit trayendo las mejoras desde el repositorio original (`upstream`) sin borrar mis cambios, sube la actualización a mi fork, revisa `CAMBIOS.md` y dime si falta algún paso como `npm run publicar-panel` o `npm run instalar`.»* |
| **3. Cambiar colores, letras o diseño sin romper Sanity** | *«Lee `AGENTS.md`. Ajusta los colores o estilos en `web/src/styles/` para adaptarlos a [tu web o referencia], manteniendo la lectura desde Sanity intacta y pasando `npm run verificar-sanity` y `npm run build`.»* |
| **4. Añadir un bloque o página nueva** | *«Lee `AGENTS.md`. Quiero añadir [describe qué bloque o página]. Dime primero si ya se puede crear desde Sanity Studio (`Secciones extra` o `Páginas` `/[slug]`) antes de tocar ningún archivo de código.»* |
| **5. Crear un campo o módulo nuevo en Sanity + Astro** | *«Lee `AGENTS.md`. Añade un campo/módulo editable para [describe qué necesitas] en `studio/schemas/index.ts`, con respaldo en `web/src/data/negocio.json`, conectado en `web/src/lib/contenido.ts` y mostrado en `.astro`. Ejecuta `npm run verificar-sanity`, compila `web` y `studio` y dime cuándo ejecutar `npm run publicar-panel`.»* |
| **6. Rescatar cambios hechos en Astro que no salen en Sanity** | *«Lee `AGENTS.md`. Ejecuta `npm run verificar-sanity` y revisa `web/src/` para detectar cualquier texto, página o módulo nuevo que haya quedado fijo en Astro sin poderse editar ni encender desde Sanity Studio. Pásalo a Sanity (`seccion`/`pagina` o esquema propio), compila todo y dime cuándo lanzar `npm run publicar-panel`.»* |
| **7. Preparar textos claros para tu web sin inventar datos** | *«Lee `MEMORIA.md` y usa `redactar-landing` junto con `humanizar-textos` para preparar los textos de [Portada / Servicios / FAQs] con mi ruta exacta en Sanity Studio, sin inventar cifras ni reseñas.»* |
| **8. Comprobar si todo está sano antes de subir cambios** | *«Ejecuta `npm run verificar-sanity`, `npm run build` y `npm run auditar`, y enséñame el resumen de qué está bien y qué falta.»* |
| **9. Ver qué cambiaste y subirlo a GitHub** | *«Muestra `git status` y `git diff`, comprueba que no hay archivos `.env` ni claves secretas, y dame los pasos exactos para hacer `git commit` y `git push` sin perder nada.»* |
| **10. Dejar el proyecto por hoy (cierre limpio)** | *«Lee `AGENTS.md`. Dejamos el proyecto por hoy: comprueba `npm run verificar-sanity` y `git status`, apunta en `MEMORIA.md` (sin escribir fuera de esta carpeta) en qué punto quedamos y qué toca después, y dime qué ventanas tengo que cerrar paso a paso.»* |
| **11. Volver al proyecto otro día** | *«Lee `AGENTS.md` y `MEMORIA.md`. Confirma en qué carpeta estamos, dime qué fue lo último que hicimos y cuál es el siguiente paso.»* |

---

### Recuerda dos cosas clave sobre cómo se actualiza y publica tu web

1. **Cambiar código en Astro (`web/`) ≠ cambiar textos en Sanity:** si ya tienes tu proyecto conectado a Sanity (`SANITY_PROJECT_ID`), editar el archivo de ejemplo `web/src/data/negocio.json` **no cambia tu web**. Cambia textos, fotos e interruptores desde Sanity Studio (`https://<tu-panel>.sanity.studio`).
2. **Actualizar desde el repositorio original (`Sync fork` o `upstream`):** `git pull` a secas solo mira **tu** copia en GitHub, no el repositorio original del curso. O pulsas **Sync fork → Update branch** en GitHub antes de hacer `git pull`, o usas la **frase 2** de la tabla para que tu agente configure `upstream`, traiga las mejoras y revise `CAMBIOS.md`.
3. **Si Windows o Codex bloquea una instalación o comando de Netlify/Sanity:** abre **una segunda terminal** en VS Code pulsando **`+`** arriba a la derecha del panel inferior, pega ahí el comando que te indique el agente (por ejemplo `npm run instalar`, `npm run publicar-panel` o `codex mcp add ...`) y, cuando acabe sin errores en rojo, **cierra la terminal de `codex` (papelera o `Ctrl + C`) y vuelve a abrir `codex`** para que cargue lo instalado.
4. **Para conectar Sanity y Netlify en Codex CLI** (en esa segunda terminal, fuera de `codex`, y luego cierra y reabre `codex`):
   ```bash
   codex mcp add sanity --url https://mcp.sanity.io
   codex mcp add netlify --url https://mcp.netlify.com/mcp
   codex mcp list
   ```
