import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * O único card do site (RF4.1). Nenhuma seção define borda, fundo ou sombra de card por conta própria:
 * usa este componente e escolhe a variante.
 */
@Component({
  selector: 'app-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'card',
    '[class.card--destaque]': "variante() === 'destaque'",
  },
  template: `<ng-content />`,
  styleUrl: './card.component.scss',
})
export class CardComponent {
  readonly variante = input<'destaque' | 'neutro'>('neutro');
}
