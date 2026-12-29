import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CLIENTES } from '../../../conteudo/clientes';
import { DEPOIMENTOS } from '../../../conteudo/depoimentos';
import { EQUIPE } from '../../../conteudo/equipe';
import { CardComponent } from '../../../shared/card/card.component';
import { SectionHeaderComponent } from '../../../shared/section-header/section-header.component';

/**
 * Prova (RF5.2, RF5.3): clientes, depoimentos e equipe. Clientes e depoimentos só aparecem quando há
 * algum autorizado; sem item, o bloco nem é renderizado. Título de `original/index.html:784`.
 */
@Component({
  selector: 'app-prova',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CardComponent, SectionHeaderComponent],
  templateUrl: './prova.component.html',
  styleUrl: './prova.component.scss',
})
export class ProvaComponent {
  readonly clientes = input(CLIENTES);
  readonly depoimentos = input(DEPOIMENTOS);
  protected readonly equipe = EQUIPE;
}
