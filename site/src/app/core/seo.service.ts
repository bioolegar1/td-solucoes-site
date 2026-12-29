import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { EMPRESA } from '../conteudo/empresa';

export interface SeoDaPagina {
  /** Título sem o nome da empresa; `null` na página inicial. */
  titulo: string | null;
  descricao: string;
  /** Caminho da rota, começando em `/`. Vira o canonical e o `og:url`. */
  caminho: string;
  /** `false` só na página 404. */
  indexar?: boolean;
}

const SUFIXO_INICIAL = 'Gestão logística e operacional para transportadoras e frotas';

/**
 * Título, descrição, Open Graph e canonical de cada rota (RF10.2). Roda também no prerender, então
 * tudo sai no HTML estático.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly documento = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  definir(pagina: SeoDaPagina): void {
    const titulo = pagina.titulo
      ? `${pagina.titulo} | ${EMPRESA.nome}`
      : `${EMPRESA.nome} | ${SUFIXO_INICIAL}`;
    const url = EMPRESA.site + pagina.caminho;

    this.title.setTitle(titulo);
    this.meta.updateTag({ name: 'description', content: pagina.descricao });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:site_name', content: EMPRESA.nome });
    this.meta.updateTag({ property: 'og:locale', content: 'pt_BR' });
    this.meta.updateTag({ property: 'og:title', content: titulo });
    this.meta.updateTag({ property: 'og:description', content: pagina.descricao });
    this.meta.updateTag({ property: 'og:url', content: url });
    // Imagem e metas do Twitter iguais às do site antigo (`original/index.html:20-26`).
    const imagem = `${EMPRESA.site}/img/og-image.jpg`;
    this.meta.updateTag({ property: 'og:image', content: imagem });
    this.meta.updateTag({ property: 'og:image:width', content: '1200' });
    this.meta.updateTag({ property: 'og:image:height', content: '630' });
    this.meta.updateTag({ property: 'og:image:alt', content: EMPRESA.nome });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: titulo });
    this.meta.updateTag({ name: 'twitter:description', content: pagina.descricao });
    this.meta.updateTag({ name: 'twitter:image', content: imagem });

    // Página fora do índice (404) não declara canonical: não há versão "certa" dela para apontar.
    if (pagina.indexar === false) {
      this.meta.updateTag({ name: 'robots', content: 'noindex' });
      this.documento.head.querySelector('link[rel="canonical"]')?.remove();
    } else {
      this.meta.removeTag('name="robots"');
      this.canonical().setAttribute('href', url);
    }
  }

  private canonical(): HTMLLinkElement {
    const existente = this.documento.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (existente) return existente;
    const link = this.documento.createElement('link');
    link.setAttribute('rel', 'canonical');
    this.documento.head.appendChild(link);
    return link;
  }
}
