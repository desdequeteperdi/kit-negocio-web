import { defineField, defineType } from 'sanity';

export const singletons = ['negocio', 'portada', 'sobre', 'resenas', 'contacto', 'buscadores', 'cookies', 'legal', 'blogAjustes', 'newsletter', 'consultaWhatsapp', 'reservas', 'catalogoAjustes', 'enlaces'];

const RUTAS_RESERVADAS = new Set(['blog', 'catalogo', 'condiciones', 'aviso-legal', 'privacidad', 'gracias', 'newsletter-gracias', 'newsletter-error', 'enlaces', '404']);

const FORMATOS_IMAGEN = 'image/jpeg,image/png,image/webp';

const texto = (name: string, title: string, extra: Record<string, unknown> = {}) =>
  defineField({ name, title, type: 'string', ...extra });
const parrafo = (name: string, title: string, extra: Record<string, unknown> = {}) =>
  defineField({ name, title, type: 'text', rows: 3, ...extra });
const url = (name: string, title: string, description = 'Déjalo vacío para no mostrarla. Empieza por https://') =>
  defineField({ name, title, type: 'url', description, validation: (r) => r.uri({ scheme: ['https'] }) });
const interruptor = (name: string, title: string, initialValue = true, extra: Record<string, unknown> = {}) =>
  defineField({ name, title, type: 'boolean', initialValue, ...extra });
const altImagen = (extra: Record<string, unknown> = {}) =>
  texto('alt', 'Descripción de la imagen', {
    description: 'Describe qué se ve en la foto para lectores de pantalla y para Google.',
    validation: (r) => r.required().warning('Recomendado para accesibilidad y Google: añade una descripción breve de la imagen'),
    ...extra,
  });

const camposSeoExtra = () => [
  defineField({
    name: 'canonical',
    title: 'Canonical manual (opcional)',
    type: 'url',
    group: 'seo',
    description: 'Déjalo vacío para usar la URL de esta página. Úsalo solo si republicas un contenido externo.',
    validation: (r) => r.uri({ scheme: ['https'] }),
  }),
  defineField({
    name: 'imagenCompartir',
    title: 'Imagen para redes sociales (OG / X, opcional)',
    type: 'image',
    group: 'seo',
    description: 'Opcional (1200 × 630 px). Si la dejas vacía, se usa la imagen principal.',
    options: { hotspot: true, accept: FORMATOS_IMAGEN },
    fields: [altImagen()],
  }),
];

// Bloques que se pueden colocar dentro de un texto largo
const bloqueImagen = defineType({
  name: 'bloqueImagen', title: 'Imagen', type: 'object',
  fields: [
    defineField({ name: 'imagen', title: 'Imagen', type: 'image', options: { hotspot: true, accept: FORMATOS_IMAGEN }, validation: (r) => r.required() }),
    altImagen(),
    texto('pie', 'Pie de foto (opcional)'),
  ],
  preview: { select: { title: 'alt', subtitle: 'pie', media: 'imagen' }, prepare: ({ title, subtitle, media }) => ({ title: title || 'Imagen', subtitle, media }) },
});

const bloqueGaleria = defineType({
  name: 'bloqueGaleria', title: 'Galería de imágenes', type: 'object',
  fields: [
    defineField({
      name: 'imagenes', title: 'Imágenes', type: 'array',
      description: 'Sube una o varias fotos en JPG, PNG o WebP (puedes editarlas antes en Canva).',
      options: { layout: 'grid' },
      validation: (r) => r.min(1),
      of: [{
        type: 'image',
        options: { hotspot: true, accept: FORMATOS_IMAGEN },
        fields: [altImagen(), texto('pie', 'Pie de foto (opcional)')],
      }],
    }),
    defineField({
      name: 'disposicion', title: 'Cómo se muestra', type: 'string', initialValue: 'cuadricula',
      options: {
        list: [
          { title: 'Cuadrícula de fotos', value: 'cuadricula' },
          { title: 'Carrusel deslizable', value: 'carrusel' },
        ],
        layout: 'radio',
      },
    }),
  ],
  preview: {
    select: { imagenes: 'imagenes', disposicion: 'disposicion' },
    prepare: ({ imagenes, disposicion }) => ({
      title: `Galería (${imagenes?.length ?? 0} foto${imagenes?.length === 1 ? '' : 's'})`,
      subtitle: disposicion === 'carrusel' ? 'Carrusel deslizable' : 'Cuadrícula',
      media: imagenes?.[0],
    }),
  },
});

const bloqueHtml = defineType({
  name: 'bloqueHtml', title: 'Código HTML', type: 'object',
  fields: [
    defineField({
      name: 'codigo', title: 'Código HTML', type: 'text', rows: 8,
      description: 'Pega aquí el código tal cual (un vídeo de YouTube, un reproductor de audio, un mapa, una presentación…). Se publica sin revisar: usa solo código de fuentes de confianza. No pegues scripts de seguimiento (Analytics, píxel de Meta): para eso están los campos de «Google, IA y buscadores», que piden consentimiento de cookies.',
    }),
  ],
  preview: { select: { codigo: 'codigo' }, prepare: ({ codigo }) => ({ title: 'Código HTML', subtitle: (codigo ?? '').slice(0, 60) }) },
});

const bloqueRecuadro = defineType({
  name: 'bloqueRecuadro', title: 'Recuadro destacado', type: 'object',
  fields: [
    defineField({
      name: 'tipo', title: 'Estilo del recuadro', type: 'string', initialValue: 'nota',
      options: {
        list: [
          { title: 'Nota informativa', value: 'nota' },
          { title: 'Consejo práctico', value: 'consejo' },
          { title: 'Aviso importante', value: 'aviso' },
        ],
        layout: 'radio',
      },
    }),
    texto('titulo', 'Título breve (opcional)'),
    parrafo('texto', 'Texto del recuadro', { validation: (r) => r.required() }),
  ],
  preview: {
    select: { title: 'titulo', subtitle: 'texto', tipo: 'tipo' },
    prepare: ({ title, subtitle, tipo }) => ({
      title: title || `Recuadro (${tipo ?? 'nota'})`,
      subtitle: (subtitle ?? '').slice(0, 60),
    }),
  },
});

const bloqueBoton = defineType({
  name: 'bloqueBoton', title: 'Botón de llamada a la acción', type: 'object',
  fields: [
    texto('etiqueta', 'Texto del botón', { validation: (r) => r.required() }),
    texto('url', 'Enlace de destino', {
      description: 'Puede ser interno (/contacto, #contacto) o externo (https://..., mailto:..., tel:...).',
      validation: (r) => r.required().custom((v) => (!v || /^(https?:\/\/|\/|#|mailto:|tel:)/.test(v) ? true : 'Empieza por /, #, https://, mailto: o tel:')),
    }),
    defineField({
      name: 'estilo', title: 'Aspecto', type: 'string', initialValue: 'principal',
      options: {
        list: [
          { title: 'Botón principal (relleno)', value: 'principal' },
          { title: 'Botón secundario (borde)', value: 'secundario' },
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'alineacion', title: 'Alineación', type: 'string', initialValue: 'izquierda',
      options: {
        list: [
          { title: 'Izquierda', value: 'izquierda' },
          { title: 'Centrado', value: 'centro' },
        ],
        layout: 'radio',
      },
    }),
  ],
  preview: {
    select: { title: 'etiqueta', subtitle: 'url' },
    prepare: ({ title, subtitle }) => ({ title: `Botón: ${title || 'Sin texto'}`, subtitle }),
  },
});

const bloqueTabla = defineType({
  name: 'bloqueTabla',
  title: 'Tabla comparativa',
  type: 'object',
  fields: [
    texto('titulo', 'Título de la tabla (opcional)'),
    defineField({
      name: 'columnas',
      title: 'Columnas (cabecera)',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'Por ejemplo: Opción, Precio, Ideal para…',
      validation: (r) => r.required().min(1),
    }),
    defineField({
      name: 'filas',
      title: 'Filas de datos',
      type: 'array',
      of: [{
        type: 'object',
        name: 'filaTabla',
        title: 'Fila',
        fields: [
          defineField({
            name: 'celdas',
            title: 'Valores de la fila (en el mismo orden que las columnas)',
            type: 'array',
            of: [{ type: 'string' }],
          }),
        ],
        preview: {
          select: { celdas: 'celdas' },
          prepare: ({ celdas }) => ({ title: Array.isArray(celdas) && celdas.length ? celdas.join(' · ') : 'Fila vacía' }),
        },
      }],
    }),
  ],
  preview: {
    select: { title: 'titulo', cols: 'columnas' },
    prepare: ({ title, cols }) => ({
      title: title || 'Tabla comparativa',
      subtitle: Array.isArray(cols) && cols.length ? cols.join(' | ') : 'Sin columnas',
    }),
  },
});

const textoLibre = (name: string, title: string, extra: Record<string, unknown> = {}) =>
  defineField({
    name,
    title,
    type: 'array',
    of: [
      {
        type: 'block',
        styles: [
          { title: 'Párrafo normal', value: 'normal' },
          { title: 'Título de sección (H2)', value: 'h2' },
          { title: 'Subtítulo (H3)', value: 'h3' },
          { title: 'Subtítulo menor (H4)', value: 'h4' },
          { title: 'Encabezado (H5)', value: 'h5' },
          { title: 'Cita destacada', value: 'blockquote' },
          { title: 'Párrafo centrado', value: 'normal-centro' },
          { title: 'Párrafo a la derecha', value: 'normal-derecha' },
          { title: 'Título H2 centrado', value: 'h2-centro' },
        ],
        marks: {
          decorators: [
            { title: 'Negrita', value: 'strong' },
            { title: 'Cursiva', value: 'em' },
            { title: 'Subrayado', value: 'underline' },
            { title: 'Tachado', value: 'strike-through' },
            { title: 'Código / Monoespaciada', value: 'code' },
            { title: 'Resaltado', value: 'resaltado' },
            { title: 'Letra editorial (Serif)', value: 'serif' },
            { title: 'Letra pequeña / Nota', value: 'pequeno' },
          ],
        },
      },
      { type: 'bloqueImagen' },
      { type: 'bloqueGaleria' },
      { type: 'bloqueRecuadro' },
      { type: 'bloqueBoton' },
      { type: 'bloqueTabla' },
      { type: 'bloqueHtml' },
    ],
    ...extra,
  });

const negocio = defineType({
  name: 'negocio', title: 'Datos del negocio', type: 'document',
  fields: [
    texto('nombre', 'Nombre del negocio', { validation: (r) => r.required() }),
    parrafo('descripcion', 'Descripción corta'),
    defineField({
      name: 'tipoNegocio', title: 'Tipo de actividad (para Google)', type: 'string', initialValue: 'LocalBusiness',
      description: 'Ayuda a buscadores y asistentes de IA a clasificar tu actividad.',
      options: {
        list: [
          { title: 'Negocio local o autónomo (general)', value: 'LocalBusiness' },
          { title: 'Servicios profesionales o consultoría', value: 'ProfessionalService' },
          { title: 'Comercio o tienda', value: 'Store' },
          { title: 'Salud, bienestar o estética', value: 'HealthAndBeautyBusiness' },
          { title: 'Hogar, reformas, instalaciones o jardinería', value: 'HomeAndConstructionBusiness' },
          { title: 'Hostelería o alimentación', value: 'FoodEstablishment' },
        ],
      },
    }),
    texto('telefono', 'Teléfono'),
    texto('email', 'Email'),
    texto('whatsapp', 'WhatsApp (solo números, con prefijo: 34600000000)'),
    texto('zona', 'Zona donde trabajas'),
    texto('horario', 'Horario de atención (opcional)', { description: 'Por ejemplo: Lunes a viernes de 9:30 a 19:00.' }),
    url('instagram', 'Instagram (enlace a tu perfil)'),
    url('youtube', 'YouTube (enlace a tu canal)'),
    url('tiktok', 'TikTok (enlace a tu perfil)'),
    url('facebook', 'Facebook (enlace a tu página)'),
    texto('otraRedNombre', 'Otra red: nombre (LinkedIn, Pinterest…)'),
    url('otraRed', 'Otra red: enlace'),
    defineField({
      name: 'tema', title: 'Colores de la web', type: 'string', initialValue: 'verde',
      options: { list: [{ title: 'Verde', value: 'verde' }, { title: 'Azul', value: 'azul' }, { title: 'Terracota', value: 'terracota' }], layout: 'radio' },
    }),
    defineField({
      name: 'estilo', title: 'Estilo de la web', type: 'string', initialValue: 'clasico',
      description: 'Cambia el diseño completo (tipografía, formas y animaciones). Se combina con los colores.',
      options: {
        list: [
          { title: 'Clásico: sobrio y sin animaciones', value: 'clasico' },
          { title: 'Moderno: titulares grandes, sombras y animaciones suaves', value: 'moderno' },
          { title: 'Editorial: elegante, mucho espacio y tipografía con serifa', value: 'editorial' },
        ],
        layout: 'radio',
      },
    }),
  ],
  preview: { prepare: () => ({ title: 'Datos del negocio' }) },
});

const portada = defineType({
  name: 'portada', title: 'Portada', type: 'document',
  fields: [
    texto('titular', 'Titular'),
    parrafo('presentacion', 'Presentación'),
    texto('textoBoton', 'Texto del botón'),
    defineField({ name: 'imagen', title: 'Imagen', type: 'image', options: { hotspot: true, accept: FORMATOS_IMAGEN }, fields: [altImagen()] }),
  ],
  preview: { prepare: () => ({ title: 'Portada' }) },
});

const sobre = defineType({
  name: 'sobre', title: 'Quiénes somos', type: 'document',
  fields: [
    interruptor('mostrar', 'Mostrar esta sección'),
    texto('titulo', 'Título'),
    parrafo('texto', 'Texto'),
    defineField({ name: 'puntos', title: 'Puntos destacados', type: 'array', of: [{ type: 'string' }] }),
  ],
  preview: { prepare: () => ({ title: 'Quiénes somos' }) },
});

const PLATAFORMAS_RESENAS = [
  { title: 'Google Maps (Google Business Profile)', value: 'Google Maps' },
  { title: 'ProvenExpert', value: 'ProvenExpert' },
  { title: 'Trustpilot', value: 'Trustpilot' },
  { title: 'LinkedIn (Recomendaciones)', value: 'LinkedIn' },
  { title: 'Doctoralia', value: 'Doctoralia' },
  { title: 'Habitissimo', value: 'Habitissimo' },
  { title: 'Cronoshare', value: 'Cronoshare' },
  { title: 'TripAdvisor / TheFork', value: 'TripAdvisor' },
  { title: 'Bodas.net', value: 'Bodas.net' },
  { title: 'Sortlist / Clutch', value: 'Sortlist' },
  { title: 'Apple Maps / Facebook', value: 'Facebook' },
  { title: 'Otro directorio o perfil público', value: 'Otro' },
];

const resenas = defineType({
  name: 'resenas', title: 'Reseñas y perfiles verificados', type: 'document',
  fields: [
    interruptor('mostrar', 'Mostrar sección de reseñas en la portada', false, {
      description: 'Muestra solo reseñas y perfiles reales que un visitante pueda comprobar. Nunca inventes testimonios ni puntuaciones.',
    }),
    texto('titulo', 'Título de la sección', { initialValue: 'Lo que dicen nuestros clientes' }),
    parrafo('texto', 'Subtítulo o introducción (opcional)', {
      rows: 2,
      description: 'Por ejemplo: «Valoraciones reales verificadas en nuestros perfiles públicos».',
    }),
    url('urlDejarResena', 'Enlace para que un cliente te deje una reseña (opcional)', 'Tu enlace directo de invitación a reseña (Google Maps, ProvenExpert, Trustpilot…). Empieza por https://'),
    texto('textoBotonResena', 'Texto del botón para dejar reseña', { initialValue: 'Dejar una reseña' }),
    defineField({
      name: 'perfiles', title: 'Perfiles de reseñas verificados (Google, ProvenExpert, Trustpilot, LinkedIn, directorios…)', type: 'array',
      description: 'Añade los perfiles públicos donde se pueden comprobar tus valoraciones reales (y que refuerzan tu visibilidad local y en asistentes de IA).',
      of: [{
        type: 'object', name: 'perfilResenas', title: 'Perfil de reseñas',
        fields: [
          defineField({
            name: 'plataforma', title: 'Plataforma o directorio', type: 'string', initialValue: 'Google Maps',
            options: { list: PLATAFORMAS_RESENAS },
            validation: (r) => r.required(),
          }),
          texto('nombrePersonalizado', 'Nombre del directorio (solo si elegiste «Otro»)', {
            description: 'Por ejemplo: «Colegio Oficial» o «Páginas Amarillas».',
          }),
          defineField({
            name: 'url', title: 'Dirección web de tu perfil público (https://...)', type: 'url',
            description: 'Enlace directo a tu ficha de Google Maps, perfil de ProvenExpert, Trustpilot, LinkedIn o directorio.',
            validation: (r) => r.required().uri({ scheme: ['https'] }),
          }),
          texto('nota', 'Nota media actual (opcional)', {
            description: 'Por ejemplo: «4,9 / 5» o «Excelente». Pon solo el dato real que figure en ese perfil.',
          }),
          texto('total', 'Total de reseñas (opcional)', {
            description: 'Por ejemplo: «38 reseñas» o «14 recomendaciones».',
          }),
        ],
        preview: {
          select: { plataforma: 'plataforma', otro: 'nombrePersonalizado', nota: 'nota', total: 'total' },
          prepare: ({ plataforma, otro, nota, total }) => ({
            title: plataforma === 'Otro' && otro ? otro : plataforma || 'Perfil',
            subtitle: [nota, total].filter(Boolean).join(' · ') || 'Ver perfil público',
          }),
        },
      }],
    }),
    defineField({
      name: 'lista', title: 'Reseñas destacadas', type: 'array',
      description: 'Copia aquí entre 2 y 6 reseñas reales publicadas por tus clientes, indicando de qué plataforma proceden.',
      of: [{
        type: 'object', name: 'resenaItem', title: 'Reseña',
        fields: [
          texto('autor', 'Nombre o iniciales del cliente', { validation: (r) => r.required() }),
          texto('detalleAutor', 'Contexto: servicio, barrio o cargo/empresa (opcional)', {
            description: 'Por ejemplo: «Terraza en Chamberí» o «Directora en Clínica Norte». Ayuda al SEO local y da contexto real.',
          }),
          defineField({
            name: 'estrellas', title: 'Puntuación (1 a 5 estrellas)', type: 'number', initialValue: 5,
            validation: (r) => r.required().integer().min(1).max(5),
          }),
          parrafo('texto', 'Texto de la reseña', {
            rows: 3,
            description: 'El texto real que escribió el cliente.',
            validation: (r) => r.required(),
          }),
          texto('fecha', 'Fecha o mes (opcional)', {
            description: 'Por ejemplo: «Octubre 2026». Las reseñas recientes pesan más.',
          }),
          defineField({
            name: 'fuente', title: 'Dónde está publicada', type: 'string', initialValue: 'Google Maps',
            options: { list: PLATAFORMAS_RESENAS },
          }),
          texto('fuentePersonalizada', 'Nombre de la fuente (solo si elegiste «Otro»)'),
          url('urlFuente', 'Enlace directo a la reseña o al perfil donde comprobarla (opcional)', 'Empieza por https://'),
        ],
        preview: {
          select: { autor: 'autor', detalle: 'detalleAutor', fuente: 'fuente', estrellas: 'estrellas' },
          prepare: ({ autor, detalle, fuente, estrellas }) => ({
            title: `${'★'.repeat(Number(estrellas) || 5)} · ${autor || 'Reseña'}`,
            subtitle: [detalle, fuente].filter(Boolean).join(' · '),
          }),
        },
      }],
    }),
  ],
  preview: { prepare: () => ({ title: 'Reseñas y perfiles verificados' }) },
});

const contacto = defineType({
  name: 'contacto', title: 'Contacto', type: 'document',
  fields: [parrafo('texto', 'Texto de invitación'), interruptor('mostrarFormulario', 'Mostrar formulario')],
  preview: { prepare: () => ({ title: 'Contacto' }) },
});

const newsletter = defineType({
  name: 'newsletter', title: 'Newsletter', type: 'document',
  fields: [
    interruptor('mostrar', 'Mostrar el formulario de suscripción', false),
    texto('titulo', 'Título'),
    parrafo('texto', 'Texto de invitación'),
    texto('textoBoton', 'Texto del botón'),
    parrafo('consentimiento', 'Texto de consentimiento', { description: 'Qué recibirá la persona y que puede darse de baja cuando quiera.' }),
  ],
  preview: { prepare: () => ({ title: 'Newsletter' }) },
});

const consultaWhatsapp = defineType({
  name: 'consultaWhatsapp', title: 'Consulta por WhatsApp', type: 'document',
  fields: [
    interruptor('mostrar', 'Mostrar el formulario de consulta por WhatsApp', false, {
      description: 'Necesita el teléfono de WhatsApp en «Datos del negocio». Los datos se guardan en tu hoja de Google (ver GUIA-MODULOS).',
    }),
    texto('titulo', 'Título'),
    parrafo('texto', 'Texto de invitación'),
    texto('textoBoton', 'Texto del botón'),
    parrafo('consentimiento', 'Texto de consentimiento', { description: 'Avisa de que sus datos se guardan para atender la consulta.' }),
  ],
  preview: { prepare: () => ({ title: 'Consulta por WhatsApp' }) },
});

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const reservas = defineType({
  name: 'reservas', title: 'Reservas con Google Calendar', type: 'document',
  fields: [
    interruptor('mostrar', 'Mostrar el formulario de reservas', false, {
      description: 'Necesita conectar tu Google Calendar (ver GUIA-MODULOS). Si no lo has conectado, no lo actives.',
    }),
    texto('titulo', 'Título'),
    parrafo('texto', 'Texto de invitación'),
    texto('textoBoton', 'Texto del botón'),
    parrafo('consentimiento', 'Texto de consentimiento', { description: 'Avisa de que sus datos se guardan para gestionar la reserva.' }),
    defineField({
      name: 'duraciones', title: 'Duraciones que se pueden reservar (en minutos)', type: 'array', initialValue: [60],
      of: [{ type: 'number', validation: (r) => r.integer().min(15).max(480) }],
      description: 'Por ejemplo 30, 60 y 90. Si pones solo una, no se pregunta. Entre 15 y 480 minutos.',
      validation: (r) => r.required().min(1),
    }),
    defineField({
      name: 'precioPorHora', title: 'Precio por hora (€)', type: 'number', initialValue: 0,
      description: 'El precio de cada reserva se calcula con la duración: 60 min = 1 hora, 90 min = 1,5 horas. Con 0 no se muestra precio.',
      validation: (r) => r.min(0),
    }),
    texto('horaInicio', 'Hora de apertura (HH:MM)', { initialValue: '09:00', validation: (r) => r.required().regex(HORA, { name: 'hora' }).error('Escribe la hora así: 09:00') }),
    texto('horaFin', 'Hora de cierre (HH:MM)', { initialValue: '18:00', validation: (r) => r.required().regex(HORA, { name: 'hora' }).error('Escribe la hora así: 18:00') }),
    defineField({
      name: 'dias', title: 'Días de la semana con reservas', type: 'array', initialValue: [1, 2, 3, 4, 5],
      of: [{ type: 'number' }],
      options: { layout: 'grid', list: [
        { title: 'Lunes', value: 1 }, { title: 'Martes', value: 2 }, { title: 'Miércoles', value: 3 }, { title: 'Jueves', value: 4 },
        { title: 'Viernes', value: 5 }, { title: 'Sábado', value: 6 }, { title: 'Domingo', value: 7 },
      ] },
      validation: (r) => r.required().min(1),
    }),
    defineField({ name: 'antelacionHoras', title: 'Antelación mínima (horas)', type: 'number', initialValue: 24, description: 'Con cuántas horas de margen como mínimo se puede reservar.', validation: (r) => r.min(0).max(720) }),
    defineField({ name: 'diasMaximos', title: 'Hasta cuántos días vista se puede reservar', type: 'number', initialValue: 60, validation: (r) => r.min(1).max(365) }),
  ],
  preview: { prepare: () => ({ title: 'Reservas con Google Calendar' }) },
});

const cookies = defineType({
  name: 'cookies', title: 'Banner de cookies', type: 'document',
  fields: [
    interruptor('mostrar', 'Activar banner de cookies', false, {
      description: 'Muestra el banner compacto de consentimiento. Si tienes GA4, GTM o píxel de Meta rellenos, se muestra automáticamente por ley aunque esté apagado.',
    }),
    parrafo('texto', 'Mensaje del banner', {
      description: 'Explica de forma breve qué cookies usas. Al final se añade el enlace a /privacidad.',
    }),
    texto('textoAceptar', 'Texto del botón aceptar'),
    texto('textoRechazar', 'Texto del botón rechazar'),
    texto('textoEnlace', 'Texto del enlace a privacidad'),
  ],
  preview: { prepare: () => ({ title: 'Banner de cookies' }) },
});

const buscadores = defineType({
  name: 'buscadores', title: 'Google, IA y buscadores', type: 'document',
  fields: [
    texto('titulo', 'Título en Google', { validation: (r) => r.max(70) }),
    parrafo('descripcion', 'Descripción en Google', { validation: (r) => r.max(160) }),
    defineField({
      name: 'imagenCompartir', title: 'Imagen al compartir la web', type: 'image',
      options: { accept: FORMATOS_IMAGEN },
      description: 'Se ve al compartir el enlace en WhatsApp, redes o LinkedIn. Mejor horizontal, de 1200 × 630 px (JPG, PNG o WebP). Si la dejas vacía se usa la de la portada.',
    }),
    interruptor('publicarLlmsTxt', 'Publicar resumen para asistentes de IA (/llms.txt)', true, {
      description: 'Genera automáticamente /llms.txt con la información de tu negocio, servicios, preguntas frecuentes y artículos para que asistentes de IA (ChatGPT, Claude, Perplexity…) entiendan mejor tu web.',
    }),
    interruptor('publicarSitemap', 'Publicar mapa del sitio para buscadores (/sitemap-index.xml)', true, {
      description: 'Genera automáticamente /sitemap-index.xml y /sitemap-0.xml al compilar la web (`npm run build` o Netlify) con todas las páginas públicas, su prioridad y fecha de actualización (`lastmod`), excluyendo páginas ocultas (noindex). Es la URL que se envía en Google Search Console.',
    }),
    interruptor('sitemapIncluirInicio', 'Sitemap: incluir portada (/)', true),
    interruptor('sitemapIncluirBlog', 'Sitemap: incluir blog y entradas (/blog)', true),
    interruptor('sitemapIncluirCatalogo', 'Sitemap: incluir catálogo y productos (/catalogo)', true),
    interruptor('sitemapIncluirPaginas', 'Sitemap: incluir páginas y landings propias', true),
    interruptor('sitemapIncluirEnlaces', 'Sitemap: incluir página /enlaces', true),
    interruptor('sitemapIncluirLegales', 'Sitemap: incluir páginas legales (/aviso-legal, /privacidad, /politica-de-cookies)', true),
    defineField({
      name: 'sitemapUrlsExtra',
      title: 'Sitemap: URLs adicionales',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'Rutas extra para añadir al sitemap (por ejemplo /#servicios, /#sobre, /#contacto o URLs completas).',
    }),
    defineField({
      name: 'sitemapExcluir',
      title: 'Sitemap: rutas a excluir',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'Rutas exactas que quieras ocultar del sitemap (por ejemplo /privacidad o /aviso-legal).',
    }),
    texto('searchConsole', 'Código de Google Search Console', {
      description: 'Solo el código de verificación (el valor de "content" de la etiqueta meta). Déjalo vacío si no lo usas.',
      validation: (r) => r.regex(/^[\w-]{20,100}$/, { name: 'código' }).warning('Pega solo el código, sin la etiqueta completa'),
    }),
    texto('ga4', 'ID de Google Analytics 4', {
      description: 'Empieza por G- (por ejemplo G-ABC123XYZ9). Si lo rellenas, la web pedirá consentimiento de cookies.',
      validation: (r) => r.regex(/^G-[A-Z0-9]{4,20}$/, { name: 'ID de GA4' }).warning('Debe tener el formato G-XXXXXXXXXX'),
    }),
    texto('gtm', 'ID de Google Tag Manager', {
      description: 'Empieza por GTM- (por ejemplo GTM-ABC1234). Si lo rellenas, la web pedirá consentimiento de cookies antes de cargarlo.',
      validation: (r) => r.regex(/^GTM-[A-Z0-9]{4,15}$/, { name: 'ID de GTM' }).warning('Debe tener el formato GTM-XXXXXXX'),
    }),
    texto('metaPixel', 'ID del píxel / Conjunto de datos de Meta', {
      description: 'Número único de 15 o 16 cifras del Administrador de eventos de Meta (Dataset ID). Si lo rellenas, la web pedirá consentimiento de cookies y medirá PageView y Lead en /gracias.',
      validation: (r) => r.regex(/^\d{8,20}$/, { name: 'ID del píxel' }).warning('Debe ser un número, sin letras ni espacios'),
    }),
  ],
  preview: { prepare: () => ({ title: 'Google, IA y buscadores' }) },
});

const legal = defineType({
  name: 'legal', title: 'Datos legales', type: 'document',
  fields: [
    texto('titular', 'Nombre o razón social'),
    texto('nif', 'NIF'),
    texto('domicilio', 'Domicilio'),
    texto('plazoConservacion', 'Plazo de conservación de los datos de contacto'),
    defineField({
      name: 'tipoVenta', title: 'Condiciones de venta: qué vendes', type: 'string', initialValue: 'fisica',
      description: 'Solo se usa si activas la tienda. Cambia el texto de las condiciones de venta.',
      options: { list: [{ title: 'Productos físicos (envío y devoluciones)', value: 'fisica' }, { title: 'Productos digitales (descarga o acceso online)', value: 'digital' }], layout: 'radio' },
    }),
    texto('plazoEntrega', 'Condiciones de venta: plazo de entrega', { description: 'Solo se usa si algún producto tiene enlace de pago. Productos físicos: 3 a 5 días laborables en la península. Digitales: cómo se entrega, por ejemplo «enlace de descarga en la página tras el pago y por email».' }),
    parrafo('devoluciones', 'Condiciones de venta: devoluciones (solo productos físicos)', { description: 'Solo se usa si algún producto tiene enlace de pago. Por ejemplo: 14 días naturales desde la recepción, con el producto sin usar.' }),
    textoLibre('avisoLegalTexto', 'Aviso legal personalizado (opcional)', {
      description: 'Si lo rellenas, sustituye al texto automático de /aviso-legal. Si lo dejas vacío, se usa el borrador automático con tus datos.',
    }),
    textoLibre('privacidadTexto', 'Política de privacidad personalizada (opcional)', {
      description: 'Si la rellenas, sustituye al texto automático de /privacidad. Si la dejas vacía, se usa el borrador automático.',
    }),
    textoLibre('cookiesTexto', 'Política de cookies personalizada (opcional)', {
      description: 'Se publica en /politica-de-cookies. Si la dejas vacía, se muestra un resumen automático según tus ajustes de cookies y analítica.',
    }),
    textoLibre('condicionesTexto', 'Términos y condiciones / Condiciones de uso (opcional)', {
      description: 'Activa y personaliza la página /condiciones (ToS / condiciones de contratación o venta). Si la dejas vacía y no hay tienda, /condiciones no se publica.',
    }),
  ],
  preview: { prepare: () => ({ title: 'Datos legales' }) },
});

const blogAjustes = defineType({
  name: 'blogAjustes', title: 'Blog: ajustes y comentarios', type: 'document',
  fields: [
    interruptor('mostrar', 'Mostrar el blog', false),
    texto('titulo', 'Título'),
    parrafo('introduccion', 'Introducción'),
    interruptor('comentarios', 'Activar comentarios en las entradas', false, {
      description: 'Los comentarios enviados desde la web llegan a «2. Blog → Comentarios» sin publicar hasta que marques «Publicar este comentario». También puedes activarlo o desactivarlo entrada por entrada.',
    }),
  ],
  preview: { prepare: () => ({ title: 'Blog: ajustes y comentarios' }) },
});

const comentario = defineType({
  name: 'comentario', title: 'Comentario del blog', type: 'document',
  fields: [
    defineField({ name: 'entrada', title: 'Entrada del blog', type: 'reference', to: [{ type: 'entrada' }], validation: (r) => r.required() }),
    texto('autor', 'Nombre o alias', { validation: (r) => r.required().max(80) }),
    texto('email', 'Email (opcional, nunca se muestra en la web)'),
    parrafo('texto', 'Comentario', { validation: (r) => r.required().min(3).max(2000) }),
    interruptor('aprobado', 'Publicar este comentario en la web', false, {
      description: 'Mientras esté apagado, el comentario queda guardado en el panel pero no sale en la web pública.',
    }),
    defineField({ name: 'fecha', title: 'Fecha', type: 'datetime', initialValue: () => new Date().toISOString() }),
  ],
  orderings: [{ title: 'Más recientes primero', name: 'fechaDesc', by: [{ field: 'fecha', direction: 'desc' }] }],
  preview: {
    select: { title: 'autor', aprobado: 'aprobado', entrada: 'entrada.titulo' },
    prepare: ({ title, aprobado, entrada }) => ({
      title: title || 'Sin nombre',
      subtitle: `${aprobado ? 'Publicado' : 'Pendiente de moderación'} · ${entrada || 'Sin entrada'}`,
    }),
  },
});

const servicio = defineType({
  name: 'servicio', title: 'Servicio', type: 'document',
  fields: [
    defineField({ name: 'orden', title: 'Orden (1 sale primero)', type: 'number', validation: (r) => r.required().integer().min(1) }),
    texto('nombre', 'Nombre', { validation: (r) => r.required() }),
    parrafo('descripcion', 'Descripción'),
    texto('precio', 'Precio (texto libre)'),
  ],
  orderings: [{ title: 'Orden', name: 'orden', by: [{ field: 'orden', direction: 'asc' }] }],
  preview: { select: { title: 'nombre', subtitle: 'precio' } },
});

const pregunta = defineType({
  name: 'pregunta', title: 'Pregunta frecuente', type: 'document',
  fields: [
    defineField({ name: 'orden', title: 'Orden', type: 'number', initialValue: 1 }),
    texto('pregunta', 'Pregunta', { validation: (r) => r.required() }),
    parrafo('respuesta', 'Respuesta'),
  ],
  orderings: [{ title: 'Orden', name: 'orden', by: [{ field: 'orden', direction: 'asc' }] }],
  preview: { select: { title: 'pregunta' } },
});

const entrada = defineType({
  name: 'entrada', title: 'Entrada del blog', type: 'document',
  groups: [
    { name: 'contenido', title: '1. Artículo', default: true },
    { name: 'organizacion', title: '2. Categoría, etiquetas y fotos' },
    { name: 'seo', title: '3. Google e IA' },
  ],
  fields: [
    texto('titulo', 'Título', { group: 'contenido', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Dirección web', type: 'slug', group: 'contenido', options: { source: 'titulo', maxLength: 80 }, validation: (r) => r.required() }),
    defineField({
      name: 'fecha', title: 'Fecha', type: 'date', group: 'contenido',
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (r) => r.required(),
    }),
    parrafo('resumen', 'Resumen', {
      group: 'contenido',
      description: 'Una o dos frases que aparecen en el listado del blog y como descripción por defecto.',
      validation: (r) => r.required().warning('Recomendado: escribe un resumen claro de 1 o 2 frases'),
    }),
    parrafo('respuestaDirecta', 'En resumen / Respuesta directa (opcional, para IA y lectura rápida)', {
      group: 'contenido', rows: 2,
      description: 'Responde en 40-60 palabras a la pregunta principal del artículo. Se destaca al principio de la entrada y facilita que buscadores y asistentes de IA citen tu artículo.',
      validation: (r) => r.max(320),
    }),
    defineField({
      name: 'imagen', title: 'Imagen principal', type: 'image', group: 'contenido',
      options: { hotspot: true, accept: FORMATOS_IMAGEN },
      description: 'Foto de cabecera de la entrada (JPG, PNG o WebP). Puedes diseñarla o recortarla antes en Canva.',
      fields: [altImagen()],
    }),
    textoLibre('cuerpo', 'Texto del artículo', { group: 'contenido' }),
    defineField({
      name: 'faqs', title: 'Preguntas frecuentes de esta entrada', type: 'array', group: 'contenido',
      description: 'Preguntas con respuestas cortas y directas. Se muestran al final de la entrada y se envían a Google y a los asistentes de IA como datos estructurados.',
      of: [{
        type: 'object', name: 'faq', title: 'Pregunta',
        fields: [texto('pregunta', 'Pregunta', { validation: (r) => r.required() }), parrafo('respuesta', 'Respuesta', { validation: (r) => r.required() })],
        preview: { select: { title: 'pregunta', subtitle: 'respuesta' } },
      }],
    }),
    texto('categoria', 'Categoría', {
      group: 'organizacion',
      description: 'Tema principal de la entrada (por ejemplo: Terrazas, Mantenimiento). Cada categoría genera automáticamente su propia página (/blog/categoria/…).',
    }),
    defineField({
      name: 'etiquetas', title: 'Etiquetas', type: 'array', group: 'organizacion', of: [{ type: 'string' }], options: { layout: 'tags' },
      description: 'Palabras clave de la entrada. Cada etiqueta tiene su propia página en la web (/blog/etiqueta/…).',
    }),
    defineField({
      name: 'galeria', title: 'Galería de fotos de la entrada (opcional)', type: 'array', group: 'organizacion',
      description: 'Sube aquí una o varias fotos adicionales para mostrar en la entrada (puedes editarlas antes en Canva). Si prefieres intercalarlas entre párrafos, usa el botón «+» dentro del Texto del artículo.',
      options: { layout: 'grid' },
      of: [{
        type: 'image',
        options: { hotspot: true, accept: FORMATOS_IMAGEN },
        fields: [altImagen(), texto('pie', 'Pie de foto (opcional)')],
      }],
    }),
    texto('autor', 'Autor o autora', {
      group: 'organizacion',
      description: 'Aparece en la entrada y en los datos para Google. Si lo dejas vacío, se usa el nombre del negocio.',
    }),
    texto('autorRol', 'Cargo o especialidad de quien firma (opcional)', {
      group: 'organizacion',
      description: 'Refuerza la credibilidad ante lectores, Google y asistentes de IA (por ejemplo: «Paisajista en Madrid · 10 años de experiencia»).',
    }),
    texto('autorUrl', 'Enlace al perfil del autor/a (opcional)', {
      group: 'organizacion',
      description: 'Tu web, /sobre-mi, GitHub o LinkedIn. Empieza por / o https://',
      validation: (r) => r.custom((v: string | undefined) => {
        const s = (v ?? '').trim();
        return !s || /^(\/|https:\/\/)[^\s]*$/.test(s) ? true : 'Debe empezar por / o https://';
      }),
    }),
    defineField({
      name: 'autorImagen',
      title: 'Foto del autor/a (opcional)',
      type: 'image',
      group: 'organizacion',
      description: 'Refuerza la autoría (E-E-A-T) junto al nombre en la cabecera del artículo.',
      options: { hotspot: true, accept: FORMATOS_IMAGEN },
    }),
    defineField({
      name: 'actualizada', title: 'Fecha de última actualización', type: 'date', group: 'organizacion',
      description: 'Rellénala cuando revises o amplíes la entrada.',
    }),
    defineField({
      name: 'comentarios', title: 'Comentarios en esta entrada', type: 'string', group: 'organizacion',
      initialValue: 'heredar',
      options: {
        list: [
          { title: 'Seguir el ajuste general del blog', value: 'heredar' },
          { title: 'Permitir comentarios en esta entrada', value: 'activados' },
          { title: 'Desactivar comentarios en esta entrada', value: 'desactivados' },
        ],
        layout: 'radio',
      },
    }),
    texto('seoTitulo', 'Título en Google (opcional)', {
      group: 'seo',
      description: 'Si lo dejas vacío se usa el título de la entrada.',
      validation: (r) => r.max(70),
    }),
    parrafo('seoDescripcion', 'Descripción en Google (opcional)', {
      group: 'seo',
      description: 'Si la dejas vacía se usa el resumen.',
      validation: (r) => r.max(160),
    }),
    interruptor('noindex', 'Ocultar esta entrada de Google y asistentes de IA', false, {
      group: 'seo',
      description: 'Actívalo si es una prueba de clase y no quieres que aparezca en buscadores ni en /llms.txt.',
    }),
    ...camposSeoExtra(),
  ],
  orderings: [{ title: 'Más recientes', name: 'fecha', by: [{ field: 'fecha', direction: 'desc' }] }],
  preview: { select: { title: 'titulo', subtitle: 'fecha', media: 'imagen' } },
});

const catalogoAjustes = defineType({
  name: 'catalogoAjustes', title: 'Catálogo: ajustes', type: 'document',
  fields: [
    interruptor('mostrar', 'Mostrar el catálogo', false),
    texto('titulo', 'Título'),
    parrafo('introduccion', 'Introducción'),
    interruptor('tienda', 'Activar la tienda (cobrar con enlaces de pago)', false),
    texto('textoBotonPago', 'Texto del botón de compra', { description: 'Aparece en los productos con enlace de pago. Por ejemplo: Comprar, Pagar ahora.' }),
    texto('textoBoton', 'Texto del botón de cada producto', { description: 'Lleva al formulario de contacto con el producto ya escrito. Por ejemplo: Consultar, Pedir presupuesto.' }),
  ],
  preview: { prepare: () => ({ title: 'Catálogo: ajustes' }) },
});

const categoria = defineType({
  name: 'categoria', title: 'Categoría del catálogo', type: 'document',
  fields: [
    defineField({ name: 'orden', title: 'Orden (1 sale primero)', type: 'number', initialValue: 1 }),
    texto('nombre', 'Nombre', { validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Dirección web', type: 'slug', options: { source: 'nombre', maxLength: 60 }, validation: (r) => r.required() }),
    parrafo('descripcion', 'Descripción'),
    defineField({ name: 'imagen', title: 'Imagen (opcional)', type: 'image', options: { hotspot: true, accept: FORMATOS_IMAGEN }, fields: [altImagen()] }),
  ],
  orderings: [{ title: 'Orden', name: 'orden', by: [{ field: 'orden', direction: 'asc' }] }],
  preview: { select: { title: 'nombre', media: 'imagen' } },
});

const producto = defineType({
  name: 'producto', title: 'Producto', type: 'document',
  fields: [
    texto('nombre', 'Nombre', { validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Dirección web', type: 'slug', options: { source: 'nombre', maxLength: 80 }, validation: (r) => r.required() }),
    defineField({ name: 'categoria', title: 'Categoría', type: 'reference', to: [{ type: 'categoria' }], validation: (r) => r.required() }),
    parrafo('resumen', 'Resumen', { description: 'Una o dos frases. Sale en el listado y en Google.' }),
    defineField({ name: 'imagen', title: 'Imagen', type: 'image', options: { hotspot: true, accept: FORMATOS_IMAGEN }, fields: [altImagen()] }),
    defineField({ name: 'precio', title: 'Precio en euros (opcional)', type: 'number', validation: (r) => r.min(0), description: 'Solo el número, por ejemplo 45 o 12.5. Si lo dejas vacío no se muestra precio.' }),
    texto('precioTexto', 'Texto del precio (opcional)', { description: 'Sustituye al precio en pantalla. Por ejemplo: Desde 45 € o 12 € el metro.' }),
    url('enlacePago', 'Enlace de pago (opcional)', 'Solo funciona si activas la tienda en «Catálogo: ajustes». Pega el enlace de pago de Stripe (Payment Link), que empieza por https://buy.stripe.com. Si lo rellenas, el producto muestra el botón de compra. Déjalo vacío para solo consultar.'),
    interruptor('disponible', 'Disponible'),
    interruptor('destacado', 'Mostrar en la portada', false),
    defineField({ name: 'orden', title: 'Orden dentro de su categoría (1 sale primero)', type: 'number', initialValue: 1 }),
    textoLibre('descripcion', 'Descripción completa'),
  ],
  orderings: [{ title: 'Orden', name: 'orden', by: [{ field: 'orden', direction: 'asc' }] }],
  preview: { select: { title: 'nombre', subtitle: 'resumen', media: 'imagen' } },
});

const seccion = defineType({
  name: 'seccion', title: 'Sección extra de la portada', type: 'document',
  fields: [
    defineField({ name: 'orden', title: 'Orden (1 sale primero)', type: 'number', initialValue: 1 }),
    defineField({
      name: 'lugar', title: 'Dónde aparece', type: 'string', initialValue: 'antes-contacto',
      options: {
        list: [
          { title: 'Después de Servicios', value: 'despues-servicios' },
          { title: 'Después de Quiénes somos', value: 'despues-sobre' },
          { title: 'Antes de Contacto', value: 'antes-contacto' },
        ],
        layout: 'radio',
      },
    }),
    interruptor('mostrar', 'Mostrar esta sección'),
    texto('titulo', 'Título (opcional)'),
    textoLibre('contenido', 'Contenido'),
  ],
  orderings: [{ title: 'Orden', name: 'orden', by: [{ field: 'orden', direction: 'asc' }] }],
  preview: { select: { title: 'titulo', subtitle: 'lugar' }, prepare: ({ title, subtitle }) => ({ title: title || 'Sección sin título', subtitle }) },
});

const pagina = defineType({
  name: 'pagina', title: 'Página o landing de campaña', type: 'document',
  groups: [
    { name: 'contenido', title: '1. Contenido', default: true },
    { name: 'navegacion', title: '2. Menú y captación' },
    { name: 'seo', title: '3. Google e IA' },
  ],
  fields: [
    texto('titulo', 'Título de la página', { group: 'contenido', validation: (r) => r.required() }),
    defineField({
      name: 'slug', title: 'Dirección web', type: 'slug', group: 'contenido',
      options: { source: 'titulo', maxLength: 80 },
      description: 'Será la URL de la página (por ejemplo: quienes-somos o campana-verano).',
      validation: (r) => r.required().custom((val) => {
        const s = val?.current?.trim().toLowerCase() ?? '';
        return RUTAS_RESERVADAS.has(s) ? `La dirección «${s}» está reservada por el sistema; elige otra.` : true;
      }),
    }),
    defineField({
      name: 'tipo', title: 'Tipo de página', type: 'string', group: 'contenido', initialValue: 'pagina',
      options: {
        list: [
          { title: 'Subpágina de la web (Quiénes somos, servicios, información…)', value: 'pagina' },
          { title: 'Landing de campaña (para redes sociales, anuncios o email)', value: 'landing' },
        ],
        layout: 'radio',
      },
    }),
    parrafo('subtitulo', 'Subtítulo o promesa breve (opcional)', {
      group: 'contenido', rows: 2,
      description: 'Se muestra debajo del titular y sirve como descripción por defecto en Google.',
    }),
    defineField({
      name: 'imagen', title: 'Imagen principal (opcional)', type: 'image', group: 'contenido',
      options: { hotspot: true, accept: FORMATOS_IMAGEN },
      description: 'En landings de campaña aparece junto al titular (JPG, PNG o WebP).',
      fields: [altImagen()],
    }),
    textoLibre('cuerpo', 'Contenido de la página', { group: 'contenido' }),
    defineField({
      name: 'faqs', title: 'Preguntas frecuentes (opcional)', type: 'array', group: 'contenido',
      of: [{
        type: 'object', name: 'faqPagina', title: 'Pregunta',
        fields: [texto('pregunta', 'Pregunta', { validation: (r) => r.required() }), parrafo('respuesta', 'Respuesta', { validation: (r) => r.required() })],
        preview: { select: { title: 'pregunta', subtitle: 'respuesta' } },
      }],
    }),
    interruptor('mostrar', 'Publicar esta página', true, {
      group: 'navegacion',
      description: 'Desactívalo para guardarla en borrador sin publicarla en la web.',
    }),
    interruptor('mostrarEnMenu', 'Mostrar enlace en el menú superior', false, {
      group: 'navegacion',
      description: 'Actívalo para subpáginas como «Quiénes somos». Déjalo apagado en landings de campaña.',
    }),
    defineField({ name: 'orden', title: 'Orden en el menú (1 sale primero)', type: 'number', group: 'navegacion', initialValue: 1 }),
    texto('textoMenu', 'Texto corto en el menú (opcional)', {
      group: 'navegacion',
      description: 'Si lo dejas vacío se usa el título de la página.',
    }),
    interruptor('mostrarContacto', 'Mostrar formulario de contacto al final', true, { group: 'navegacion' }),
    texto('textoBotonContacto', 'Texto del botón en cabecera de landing (opcional)', {
      group: 'navegacion',
      description: 'Por ejemplo: «Pedir presupuesto» o «Reservar plaza». Lleva al formulario de la página.',
    }),
    interruptor('mostrarNewsletter', 'Mostrar bloque de newsletter al final', false, {
      group: 'navegacion',
      description: 'Solo se muestra si además tienes activada la Newsletter en el apartado 4.',
    }),
    texto('seoTitulo', 'Título en Google (opcional)', {
      group: 'seo',
      description: 'Si lo dejas vacío se usa el título de la página.',
      validation: (r) => r.max(70),
    }),
    parrafo('seoDescripcion', 'Descripción en Google (opcional)', {
      group: 'seo',
      description: 'Si la dejas vacía se usa el subtítulo.',
      validation: (r) => r.max(160),
    }),
    interruptor('noindex', 'Ocultar de Google y asistentes de IA', false, {
      group: 'seo',
      description: 'Útil para pruebas de clase o landings temporales de anuncios.',
    }),
    ...camposSeoExtra(),
  ],
  orderings: [{ title: 'Orden', name: 'orden', by: [{ field: 'orden', direction: 'asc' }] }],
  preview: {
    select: { title: 'titulo', slug: 'slug.current', tipo: 'tipo', mostrar: 'mostrar', media: 'imagen' },
    prepare: ({ title, slug, tipo, mostrar, media }) => ({
      title,
      subtitle: `${mostrar === false ? 'Oculta · ' : ''}${tipo === 'landing' ? 'Landing' : 'Subpágina'} · /${slug ?? ''}`,
      media,
    }),
  },
});

const enlaces = defineType({
  name: 'enlaces', title: 'Página /enlaces (Link in bio)', type: 'document',
  fields: [
    interruptor('mostrar', 'Activar página /enlaces', false, {
      description: 'Genera la ruta /enlaces para ponerla en tu biografía de Instagram, TikTok o LinkedIn.',
    }),
    texto('titulo', 'Título o nombre público (opcional)', {
      description: 'Si lo dejas vacío se usa el nombre del negocio.',
    }),
    parrafo('bio', 'Presentación breve', {
      rows: 2,
      description: 'Una o dos frases explicando qué haces y a quién ayudas.',
    }),
    defineField({
      name: 'imagen', title: 'Foto o logotipo (opcional)', type: 'image',
      options: { hotspot: true, accept: FORMATOS_IMAGEN },
      fields: [altImagen()],
    }),
    defineField({
      name: 'botones', title: 'Botones de enlace', type: 'array',
      description: 'Añade enlaces a tus landings de campaña, servicios, newsletter o recursos externos.',
      of: [{
        type: 'object', name: 'botonEnlace', title: 'Enlace',
        fields: [
          texto('etiqueta', 'Texto del botón', { validation: (r) => r.required() }),
          texto('url', 'Destino (empieza por / o https://)', {
            description: 'Ejemplo interno: /campana-terrazas o /#contacto. Ejemplo externo: https://...',
            validation: (r) => r.required().custom((v) => {
              const s = (v ?? '').trim();
              return /^(\/|https:\/\/)/.test(s) ? true : 'Debe empezar por / (página de tu web) o https://';
            }),
          }),
          interruptor('destacado', 'Destacar como botón principal', false),
        ],
        preview: { select: { title: 'etiqueta', subtitle: 'url' } },
      }],
    }),
    interruptor('mostrarWhatsapp', 'Mostrar botón directo de WhatsApp (si hay teléfono)', true),
    interruptor('mostrarUltimasEntradas', 'Mostrar últimos artículos del blog (si el blog está activo)', true),
    interruptor('mostrarRedes', 'Mostrar enlaces a tus redes sociales', true),
    interruptor('noindex', 'Ocultar /enlaces de Google', false),
  ],
  preview: { prepare: () => ({ title: 'Página /enlaces (Link in bio)' }) },
});

const redireccion = defineType({
  name: 'redireccion',
  title: 'Redirección 301',
  type: 'document',
  fields: [
    texto('origen', 'Ruta antigua (empieza por /)', {
      description: 'Por ejemplo: /blog/articulo-viejo',
      validation: (r) => r.required().custom((v: string | undefined) => {
        const s = (v ?? '').trim();
        return /^\/[^\s]*$/.test(s) ? true : 'Debe empezar por / y no tener espacios';
      }),
    }),
    texto('destino', 'Ruta nueva o URL destino', {
      description: 'Por ejemplo: /blog/articulo-nuevo o https://ejemplo.com/algo',
      validation: (r) => r.required().custom((v: string | undefined) => {
        const s = (v ?? '').trim();
        return /^(\/|https:\/\/)[^\s]*$/.test(s) ? true : 'Debe empezar por / o https:// y no tener espacios';
      }),
    }),
    defineField({
      name: 'codigo',
      title: 'Tipo de redirección',
      type: 'number',
      initialValue: 301,
      options: {
        list: [
          { title: '301 · Permanente (recomendada al cambiar una URL)', value: 301 },
          { title: '302 · Temporal', value: 302 },
        ],
        layout: 'radio',
      },
    }),
    interruptor('activa', 'Activa', true),
    texto('nota', 'Nota (opcional)', { description: 'Para recordar por qué se creó esta redirección.' }),
  ],
  preview: {
    select: { origen: 'origen', destino: 'destino', codigo: 'codigo', activa: 'activa' },
    prepare: ({ origen, destino, codigo, activa }) => ({
      title: `${origen || '?'} → ${destino || '?'}`,
      subtitle: `${activa === false ? 'Desactivada · ' : ''}${codigo || 301}`,
    }),
  },
});

export const schemaTypes = [negocio, portada, sobre, resenas, contacto, buscadores, cookies, legal, blogAjustes, comentario, newsletter, consultaWhatsapp, reservas, catalogoAjustes, servicio, pregunta, entrada, categoria, producto, seccion, pagina, enlaces, redireccion, bloqueImagen, bloqueGaleria, bloqueRecuadro, bloqueBoton, bloqueTabla, bloqueHtml];
