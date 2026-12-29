import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { EMPRESA } from '../../conteudo/empresa';
import { SeoService } from '../../core/seo.service';

// Provisória: o texto da política entra na tarefa 8.0.
@Component({
  selector: 'app-politica-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="envoltorio pagina"><h1>Política de privacidade</h1></div>`,
})
export class PoliticaPage {
  constructor() {
    inject(SeoService).definir({
      titulo: 'Política de privacidade',
      descricao: `Como a ${EMPRESA.nome} trata os dados enviados pelo site.`,
      caminho: '/politica-de-privacidade',
    });
  }
}
