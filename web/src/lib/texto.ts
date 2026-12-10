// Convierte los textos largos del panel (párrafos, imágenes, galerías y código HTML) en HTML.
import { toHTML } from '@portabletext/to-html';
import { optimizada } from './imagenes';

const escapa = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Texto del archivo local de ejemplo (negocio.json): una lista de párrafos
export function parrafosAHtml(parrafos: string[]): string {
  return parrafos.map((p) => `<p>${escapa(p)}</p>`).join('\n');
}

export function aHtml(bloques: any[] | null | undefined): string {
  if (!bloques?.length) return '';
  return toHTML(bloques, {
    onMissingComponent: false,
    components: {
      block: {
        'normal-centro': ({ children }: any) => `<p class="texto-centrado">${children}</p>`,
        'normal-derecha': ({ children }: any) => `<p class="texto-derecha">${children}</p>`,
        'h2-centro': ({ children }: any) => `<h2 class="texto-centrado">${children}</h2>`,
      },
      marks: {
        resaltado: ({ children }: any) => `<mark class="texto-resaltado">${children}</mark>`,
        serif: ({ children }: any) => `<span class="texto-serif">${children}</span>`,
        pequeno: ({ children }: any) => `<small class="texto-pequeno">${children}</small>`,
      },
      types: {
        bloqueImagen: ({ value }: any) => {
          const url = optimizada(value.url, 'w=1000&auto=format');
          if (!url) return '';
          const pie = value.pie ? `<figcaption>${escapa(value.pie)}</figcaption>` : '';
          return `<figure><img src="${escapa(url)}" alt="${escapa(value.alt ?? '')}" loading="lazy">${pie}</figure>`;
        },
        bloqueGaleria: ({ value }: any) => {
          const imgs = (value.imagenes ?? [])
            .map((img: any) => {
              const url = optimizada(img?.url, 'w=800&auto=format');
              if (!url) return '';
              const pie = img.pie ? `<figcaption>${escapa(img.pie)}</figcaption>` : '';
              return `<figure><img src="${escapa(url)}" alt="${escapa(img.alt ?? '')}" loading="lazy">${pie}</figure>`;
            })
            .filter(Boolean);
          if (!imgs.length) return '';
          const clase = value.disposicion === 'carrusel' ? 'galeria carrusel' : 'galeria galeria-cuadricula';
          return `<div class="${clase}">${imgs.join('')}</div>`;
        },
        bloqueRecuadro: ({ value }: any) => {
          const tipos = new Set(['nota', 'consejo', 'aviso']);
          const tipo = tipos.has(value.tipo) ? value.tipo : 'nota';
          const titulo = value.titulo ? `<p class="recuadro-titulo">${escapa(value.titulo)}</p>` : '';
          const texto = value.texto ? `<p>${escapa(value.texto).replace(/\n/g, '<br>')}</p>` : '';
          return `<aside class="recuadro recuadro-${tipo}">${titulo}${texto}</aside>`;
        },
        bloqueBoton: ({ value }: any) => {
          const url = String(value.url ?? '').trim();
          const etiqueta = String(value.etiqueta ?? '').trim();
          if (!url || !etiqueta || !/^(https?:\/\/|\/|#|mailto:|tel:)/.test(url)) return '';
          const claseBtn = value.estilo === 'secundario' ? 'boton secundario' : 'boton';
          const claseWrap = value.alineacion === 'centro' ? 'bloque-boton texto-centrado' : 'bloque-boton';
          const externo = /^https?:\/\//.test(url) ? ' target="_blank" rel="noopener noreferrer"' : '';
          return `<p class="${claseWrap}"><a class="${claseBtn}" href="${escapa(url)}"${externo}>${escapa(etiqueta)}</a></p>`;
        },
        // Código HTML pegado por quien edita la web: se publica tal cual
        bloqueHtml: ({ value }: any) => value.codigo ?? '',
      },
    },
  });
}
