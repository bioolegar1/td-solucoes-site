import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Cabeçalho de seção: rótulo, título e subtítulo. É o único lugar com numeração no site (RF4.2):
 * com `numerada`, o rótulo ganha o número do contador CSS `secao`, zerado no `body`.
 */
@Component({
  selector: 'app-section-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'secao',
    '[class.secao--numerada]': 'numerada()',
    '[class.secao--etiqueta]': 'etiqueta()',
  },
  templateUrl: './section-header.component.html',
  styleUrl: './section-header.component.scss',
})
export class SectionHeaderComponent {
  readonly rotulo = input<string>();
  readonly titulo = input.required<string>();
  readonly subtitulo = input<string>();
  readonly numerada = input(false);
  /** Sobre foto: o rótulo ganha fundo próprio, para manter o contraste do dourado. */
  readonly etiqueta = input(false);
}
