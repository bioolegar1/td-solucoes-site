import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DORES } from '../../../conteudo/dores';
import type { Dor } from '../../../conteudo/tipos';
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
  imports: [RouterLink, CardComponent, SectionHeaderComponent],
  templateUrl: './problema-solucao.component.html',
  styleUrl: './problema-solucao.component.scss',
})
export class ProblemaSolucaoComponent {
  // Traços de 24×24 no estilo de ícone de linha (refazer, medidor, documento com relógio, gráfico).
  protected readonly icones: Record<Dor['icone'], readonly string[]> = {
    retrabalho: ['M3 12a9 9 0 1 0 3-6.7L3 8', 'M3 3v5h5'],
    controle: ['M12 14l4-4', 'M3.34 19a10 10 0 1 1 17.32 0'],
    documento: [
      'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h4',
      'M14 2v6h6',
      'M16 12a5 5 0 1 0 0 10a5 5 0 1 0 0-10',
      'M16 15v2l1.5 1',
    ],
    custo: ['M22 7l-8.5 8.5-5-5L2 17', 'M16 7h6v6'],
  };

  protected readonly dores = DORES.map((dor) => ({
    ...dor,
    frente: servicoPorSlug(dor.servico)?.titulo ?? '',
  }));
}
