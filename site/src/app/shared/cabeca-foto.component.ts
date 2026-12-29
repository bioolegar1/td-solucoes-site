import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Abertura das páginas internas com uma foto do site antigo ao fundo (pedido do usuário, 29/12/2026:
 * as subpáginas ficavam vazias). A foto fica sob o fundo do tema, como no topo da página inicial, e o
 * contraste do texto por cima é medido pixel a pixel (`e2e/paginas.spec.ts`).
 */
@Component({
  selector: 'app-cabeca-foto',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cabeca-foto', '[style.--foto]': 'url()' },
  template: `<div class="envoltorio cabeca-foto__conteudo"><ng-content /></div>`,
  styles: `
    :host {
      position: relative;
      isolation: isolate;
      display: block;
      overflow: hidden;
      // No celular a cobertura fica igual de ponta a ponta; o degradê vale a partir de 768 px.
      --cobertura-lado-efetiva: var(--cobertura-topo-texto);
    }
    :host::before {
      content: '';
      position: absolute;
      inset: 0;
      z-index: -1;
      background:
        linear-gradient(
          90deg,
          color-mix(in srgb, var(--cor-fundo) var(--cobertura-topo-texto), transparent),
          color-mix(in srgb, var(--cor-fundo) var(--cobertura-lado-efetiva), transparent)
        ),
        var(--foto) center 40% / cover no-repeat;
    }
    .cabeca-foto__conteudo {
      padding-block: var(--espaco-6);
    }
    @media (min-width: 768px) {
      :host {
        --cobertura-lado-efetiva: var(--cobertura-topo-lado);
      }
      .cabeca-foto__conteudo {
        padding-block: var(--espaco-8);
      }
    }
  `,
})
export class CabecaFotoComponent {
  /** Nome do arquivo em `public/img/`, por exemplo `log-driver.jpg`. */
  readonly foto = input.required<string>();
  protected readonly url = computed(() => `url('/img/${this.foto()}')`);
}
