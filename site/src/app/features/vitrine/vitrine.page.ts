import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CardComponent } from '../../shared/card/card.component';
import { SectionHeaderComponent } from '../../shared/section-header/section-header.component';

/**
 * Página de conferência do design system, só em desenvolvimento (`ng serve`): a rota não existe no
 * build de produção, então não é pré-renderizada nem publicada. Troque o tema pelo botão do topo.
 */
@Component({
  selector: 'app-vitrine',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CardComponent, SectionHeaderComponent],
  template: `
    <app-section-header
      rotulo="Vitrine"
      titulo="Design system"
      subtitulo="Cabeçalho sem numeração, cards nas duas variantes e a escala de texto."
    />

    <div class="vitrine__grade">
      <app-card>
        <h3>Card neutro</h3>
        <p>Texto normal sobre a superfície do card.</p>
        <p class="vitrine__suave">Texto suave, para apoio.</p>
      </app-card>
      <app-card variante="destaque">
        <h3>Card de destaque</h3>
        <p>Mesmo card, com a borda no dourado da marca.</p>
        <p class="vitrine__destaque">Texto em destaque.</p>
      </app-card>
    </div>

    <app-section-header [numerada]="true" rotulo="Numerada" titulo="Primeira seção numerada" />
    <app-section-header [numerada]="true" rotulo="Numerada" titulo="Segunda seção numerada" />

    <p><small>Texto pequeno: o piso de 14 px.</small></p>
  `,
  styles: `
    .vitrine__grade {
      display: grid;
      gap: var(--espaco-4);
      margin-bottom: var(--espaco-7);
    }
    @media (min-width: 768px) {
      .vitrine__grade {
        grid-template-columns: 1fr 1fr;
      }
    }
    .vitrine__suave {
      color: var(--cor-texto-suave);
    }
    .vitrine__destaque {
      color: var(--cor-destaque-texto);
      font-weight: 700;
    }
  `,
})
export class VitrinePage {}
