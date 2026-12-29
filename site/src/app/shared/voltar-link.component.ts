import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Link de volta no alto das páginas internas (pedido do usuário, 29/12/2026: nas páginas de serviço
 * não havia um jeito visível de voltar). Alvo de 44 px; a seta é decorativa.
 */
@Component({
  selector: 'app-voltar-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <a class="voltar" routerLink="/" [fragment]="ancora()">
      <span class="voltar__seta" aria-hidden="true">←</span>{{ rotulo() }}
    </a>
  `,
  styles: `
    :host {
      display: block;
      margin-bottom: var(--espaco-4);
    }
    .voltar {
      display: inline-flex;
      align-items: center;
      gap: var(--espaco-2);
      min-height: var(--alvo-minimo);
      padding-right: var(--espaco-3);
      font-size: var(--texto-pequeno);
      font-weight: 700;
      color: var(--cor-texto);
      text-decoration: none;
    }
    .voltar:hover {
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    .voltar__seta {
      font-size: var(--texto-medio);
      color: var(--cor-destaque-texto);
    }
  `,
})
export class VoltarLinkComponent {
  readonly rotulo = input.required<string>();
  /** Seção da página inicial para onde voltar; sem ela, volta ao topo. */
  readonly ancora = input<string | undefined>(undefined);
}
