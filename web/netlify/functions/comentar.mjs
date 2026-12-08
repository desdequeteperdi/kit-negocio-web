// Guarda un comentario del blog en Sanity Studio con aprobado = false para moderarlo antes de publicar.
// Variables (Netlify > Project configuration > Environment variables):
//   SANITY_PROJECT_ID (o PUBLIC_SANITY_PROJECT_ID)
//   SANITY_DATASET    (opcional; por defecto "production")
//   SANITY_WRITE_TOKEN  token de Sanity con permiso de escritura (Editor); márcalo como secreto
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ID_SEGURO = /^[a-zA-Z0-9._-]{1,128}$/;
const SLUG_SEGURO = /^[a-z0-9-]{1,160}$/;

const volver = (req, slug, estado) => {
  const ruta = SLUG_SEGURO.test(slug) ? `/blog/${slug}?comentario=${estado}#comentarios` : `/blog?comentario=${estado}`;
  return Response.redirect(new URL(ruta, req.url), 303);
};

export default async (req) => {
  if (req.method !== 'POST') return new Response('Método no permitido', { status: 405 });

  const form = await req.formData().catch(() => null);
  const slug = String(form?.get('slug') ?? '').trim().toLowerCase();
  if (!form) return volver(req, slug, 'error');

  // Los robots rellenan el campo oculto: se responde sin guardar nada en Sanity
  if (form.get('campo-trampa')) return volver(req, slug, 'pendiente');

  const entradaId = String(form.get('entradaId') ?? '').trim();
  const autor = String(form.get('autor') ?? '').trim();
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const texto = String(form.get('texto') ?? '').trim();

  if (
    !ID_SEGURO.test(entradaId) ||
    !SLUG_SEGURO.test(slug) ||
    autor.length < 1 || autor.length > 80 ||
    texto.length < 3 || texto.length > 2000 ||
    (email && (!EMAIL.test(email) || email.length > 254))
  ) {
    return volver(req, slug, 'error');
  }

  const projectId = process.env.SANITY_PROJECT_ID || process.env.PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.SANITY_DATASET || process.env.PUBLIC_SANITY_DATASET || 'production';
  const token = process.env.SANITY_WRITE_TOKEN;

  if (!projectId || !token) {
    console.error('Comentarios: faltan SANITY_PROJECT_ID o SANITY_WRITE_TOKEN en Netlify.');
    return volver(req, slug, 'error');
  }

  const documento = {
    _type: 'comentario',
    entrada: { _type: 'reference', _ref: entradaId },
    autor,
    ...(email ? { email } : {}),
    texto,
    aprobado: false,
    fecha: new Date().toISOString(),
  };

  try {
    const r = await fetch(`https://${projectId}.api.sanity.io/v2024-01-01/data/mutate/${dataset}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ mutations: [{ create: documento }] }),
    });
    if (r.ok) return volver(req, slug, 'pendiente');
    console.error(`Comentarios: Sanity respondió ${r.status}: ${await r.text()}`);
  } catch (e) {
    console.error('Comentarios: no se pudo conectar con Sanity', e);
  }

  return volver(req, slug, 'error');
};
