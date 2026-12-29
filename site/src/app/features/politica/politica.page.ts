import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { EMPRESA } from '../../conteudo/empresa';
import { SeoService } from '../../core/seo.service';
import { CabecaFotoComponent } from '../../shared/cabeca-foto.component';
import { CardComponent } from '../../shared/card/card.component';
import { SectionHeaderComponent } from '../../shared/section-header/section-header.component';
import { VoltarLinkComponent } from '../../shared/voltar-link.component';

/**
 * Política de privacidade (RF8.1). Rascunho escrito a partir do que o site faz de verdade (formulário,
 * Resend, Vercel, GA4 só com aceite, Google Fonts, WhatsApp, tema guardado no navegador). O texto final
 * precisa ser revisado pela TD antes de publicar; os dados do controlador vêm de `conteudo/empresa.ts`.
 */
@Component({
  selector: 'app-politica-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CardComponent, SectionHeaderComponent, VoltarLinkComponent, CabecaFotoComponent],
  templateUrl: './politica.page.html',
  styles: `
    .politica section + section {
      margin-top: var(--espaco-6);
    }
    .politica p + p {
      margin-top: var(--espaco-3);
    }
    .politica p,
    .politica li {
      max-width: 68ch;
      color: var(--cor-texto-suave);
    }
    .politica ul {
      display: grid;
      gap: var(--espaco-3);
      padding-left: var(--espaco-5);
    }
    .politica strong {
      color: var(--cor-texto);
    }
    .politica__atualizacao {
      margin-top: var(--espaco-6);
      font-size: var(--texto-pequeno);
    }
  `,
})
export class PoliticaPage {
  protected readonly empresa = EMPRESA;

  constructor() {
    inject(SeoService).definir({
      titulo: 'Política de privacidade',
      descricao: `Como a ${EMPRESA.nome} trata os dados enviados pelo site.`,
      caminho: '/politica-de-privacidade',
    });
  }
}
