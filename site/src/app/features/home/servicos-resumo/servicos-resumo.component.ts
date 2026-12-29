import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICOS } from '../../../conteudo/servicos';
import { CardComponent } from '../../../shared/card/card.component';
import { SectionHeaderComponent } from '../../../shared/section-header/section-header.component';

/** Resumo das 4 frentes, cada uma com link para a sua página. Textos de `original/index.html:632-633`. */
@Component({
  selector: 'app-servicos-resumo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CardComponent, SectionHeaderComponent],
  templateUrl: './servicos-resumo.component.html',
  styleUrl: './servicos-resumo.component.scss',
})
export class ServicosResumoComponent {
  protected readonly servicos = SERVICOS;
}
