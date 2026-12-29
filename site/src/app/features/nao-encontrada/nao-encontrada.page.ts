import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SeoService } from '../../core/seo.service';

// Provisória: os links de volta e do WhatsApp entram na tarefa 8.0.
@Component({
  selector: 'app-nao-encontrada-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="envoltorio pagina"><h1>Página não encontrada</h1></div>`,
})
export class NaoEncontradaPage {
  constructor() {
    inject(SeoService).definir({
      titulo: 'Página não encontrada',
      descricao: 'Esta página não existe.',
      caminho: inject(Router).url.split(/[?#]/)[0],
      indexar: false,
    });
  }
}
