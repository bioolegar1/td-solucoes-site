import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DORES } from '../../conteudo/dores';
import { servicoPorSlug } from '../../conteudo/servicos';
import type { Dor, Servico } from '../../conteudo/tipos';
import { SeoService } from '../../core/seo.service';
import { CabecaFotoComponent } from '../../shared/cabeca-foto.component';
import { CardComponent } from '../../shared/card/card.component';
import { SectionHeaderComponent } from '../../shared/section-header/section-header.component';
import { VoltarLinkComponent } from '../../shared/voltar-link.component';
import { whatsappUrl } from '../../shared/whatsapp';
import { NaoEncontradaPage } from '../nao-encontrada/nao-encontrada.page';

interface Pagina {
  servico: Servico;
  dor: Dor | undefined;
  whatsapp: string;
}

/**
 * Página de cada frente (F7): o problema (a dor do site antigo ligada à frente), o que a TD faz
 * (itens de `original/index.html:637-673`), como funciona e o contato. Slug desconhecido mostra a 404.
 */
@Component({
  selector: 'app-servico-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    CardComponent,
    SectionHeaderComponent,
    NaoEncontradaPage,
    VoltarLinkComponent,
    CabecaFotoComponent,
  ],
  templateUrl: './servico.page.html',
  styleUrl: './servico.page.scss',
})
export class ServicoPage {
  protected readonly pagina = signal<Pagina | null>(null);

  constructor() {
    const seo = inject(SeoService);
    // `paramMap`, e não `snapshot`: se o roteador reaproveitar o componente entre dois serviços, a
    // página e o SEO acompanham a troca. O primeiro valor chega já no construtor, então o
    // prerender sai com o SEO certo.
    inject(ActivatedRoute)
      .paramMap.pipe(takeUntilDestroyed())
      .subscribe((params) => {
        const servico = servicoPorSlug(params.get('slug') ?? '');
        if (!servico) {
          // A `NaoEncontradaPage` define o SEO (com `noindex`) quando aparece.
          this.pagina.set(null);
          return;
        }
        seo.definir({ ...servico.seo, caminho: `/servicos/${servico.slug}` });
        this.pagina.set({
          servico,
          dor: DORES.find((d) => d.servico === servico.slug),
          whatsapp: whatsappUrl(`servico:${servico.slug}`),
        });
      });
  }
}
