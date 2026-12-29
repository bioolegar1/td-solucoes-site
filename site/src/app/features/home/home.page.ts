import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { EMPRESA } from '../../conteudo/empresa';
import { SeoService } from '../../core/seo.service';

// Provisória: as seções da página inicial entram na tarefa 4.0.
@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<h1>{{ nome }}</h1>`,
})
export class HomePage {
  protected readonly nome = EMPRESA.nome;

  constructor() {
    inject(SeoService).definir({ titulo: null, descricao: EMPRESA.descricao, caminho: '/' });
  }
}
