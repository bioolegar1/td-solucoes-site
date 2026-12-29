import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';
import { CardComponent } from '../../shared/card/card.component';
import { whatsappUrl } from '../../shared/whatsapp';

/**
 * Página 404. Também aparece dentro da página de serviço com slug inexistente. O build copia a versão
 * pré-renderizada em `/404` para `404.html`, que a Vercel e o servidor local servem com status 404.
 */
@Component({
  selector: 'app-nao-encontrada-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CardComponent],
  template: `
    <div class="envoltorio pagina nao-encontrada">
      <h1>Página não encontrada</h1>
      <app-card>
        <p>O endereço pode ter mudado ou estar digitado errado.</p>
        <div class="nao-encontrada__acoes">
          <a class="botao botao--secundario" routerLink="/">Voltar para a página inicial</a>
          <a class="botao botao--whatsapp" [href]="whatsapp" target="_blank" rel="noopener">
            Falar pelo WhatsApp<span class="so-leitor"> (abre em nova aba)</span>
          </a>
        </div>
      </app-card>
    </div>
  `,
  styles: `
    .nao-encontrada h1 {
      margin-bottom: var(--espaco-5);
    }
    .nao-encontrada p {
      margin-bottom: var(--espaco-4);
      color: var(--cor-texto-suave);
    }
    .nao-encontrada__acoes {
      display: flex;
      flex-wrap: wrap;
      gap: var(--espaco-3);
    }
  `,
})
export class NaoEncontradaPage {
  protected readonly whatsapp = whatsappUrl('nao-encontrada');

  constructor() {
    inject(SeoService).definir({
      titulo: 'Página não encontrada',
      descricao: 'Esta página não existe.',
      caminho: inject(Router).url.split(/[?#]/)[0],
      indexar: false,
    });
  }
}
