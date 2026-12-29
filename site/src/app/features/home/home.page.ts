import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { EMPRESA } from '../../conteudo/empresa';
import { SeoService } from '../../core/seo.service';
import { ContatoComponent } from './contato/contato.component';
import { HeroComponent } from './hero/hero.component';
import { ProblemaSolucaoComponent } from './problema-solucao/problema-solucao.component';
import { ProvaComponent } from './prova/prova.component';
import { ServicosResumoComponent } from './servicos-resumo/servicos-resumo.component';
import { SimuladorComponent } from './simulador/simulador.component';

/**
 * Página inicial como uma narrativa só (RF1.1). Os ids das seções são os do site antigo, para links
 * já compartilhados continuarem funcionando.
 */
@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    HeroComponent,
    ProblemaSolucaoComponent,
    ServicosResumoComponent,
    SimuladorComponent,
    ProvaComponent,
    ContatoComponent,
  ],
  template: `
    <section id="topo"><app-hero /></section>
    <section id="desafio" class="secao-home"><app-problema-solucao /></section>
    <section id="solucoes" class="secao-home secao-home--alt"><app-servicos-resumo /></section>
    <section id="simulador" class="secao-home"><app-simulador /></section>
    <section id="equipe" class="secao-home"><app-prova /></section>
    <section id="contato" class="secao-home secao-home--alt"><app-contato /></section>
  `,
  styles: `
    section[id] {
      scroll-margin-top: var(--espaco-8);
    }
    .secao-home {
      padding-block: var(--espaco-6);
    }
    @media (min-width: 768px) {
      .secao-home {
        padding-block: var(--espaco-7);
      }
    }
    .secao-home--alt {
      background: var(--cor-fundo-alt);
    }
  `,
})
export class HomePage {
  constructor() {
    inject(SeoService).definir({ titulo: null, descricao: EMPRESA.descricao, caminho: '/' });
  }
}
