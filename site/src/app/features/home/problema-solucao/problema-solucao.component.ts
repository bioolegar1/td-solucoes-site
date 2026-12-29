import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DORES } from '../../../conteudo/dores';
import { servicoPorSlug } from '../../../conteudo/servicos';
import { CardComponent } from '../../../shared/card/card.component';
import { SectionHeaderComponent } from '../../../shared/section-header/section-header.component';

/**
 * Problema e solução numa seção só: junta o "Desafio" e os "Diferenciais" do site antigo (RF1.1).
 * Título e texto de `original/index.html:612-614`.
 */
@Component({
  selector: 'app-problema-solucao',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CardComponent, SectionHeaderComponent],
  templateUrl: './problema-solucao.component.html',
  styleUrl: './problema-solucao.component.scss',
})
export class ProblemaSolucaoComponent {
  protected readonly dores = DORES.map((dor) => ({
    ...dor,
    frente: servicoPorSlug(dor.servico)?.titulo ?? '',
  }));
}
