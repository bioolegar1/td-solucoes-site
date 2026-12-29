import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { EMPRESA } from '../../conteudo/empresa';
import { SeoService } from '../../core/seo.service';
import { ContatoComponent } from './contato/contato.component';
import { FaixaComponent } from './faixa/faixa.component';
import { HeroComponent } from './hero/hero.component';
import { NumerosComponent } from './numeros/numeros.component';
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
    FaixaComponent,
    NumerosComponent,
    ProblemaSolucaoComponent,
    ServicosResumoComponent,
    SimuladorComponent,
    ProvaComponent,
    ContatoComponent,
  ],
  template: `
    <section id="topo"><app-hero /></section>
    <!-- Faixa do site antigo, de volta a pedido do usuário (29/12/2026). -->
    <div class="faixa-secao"><app-faixa /></div>
    <section id="desafio" class="secao-home"><app-problema-solucao /></section>
    <!-- Faixa de números do site antigo, corrigida e de volta a pedido do usuário (29/12/2026). -->
    <!-- "Diferenciais" do menu leva aqui, com o id do site antigo ("#valor"). -->
    <section id="valor" class="numeros-secao" aria-label="Diferenciais"><app-numeros /></section>
    <section id="solucoes" class="secao-home secao-home--foto"><app-servicos-resumo /></section>
    <section id="simulador" class="secao-home"><app-simulador /></section>
    <section id="equipe" class="secao-home"><app-prova /></section>
    <section id="contato" class="secao-home secao-home--alt"><app-contato /></section>
  `,
  styles: `
    section[id] {
      scroll-margin-top: var(--espaco-8);
    }
    /* Respiro entre as seções (pedido do usuário, 29/12/2026): 32 px no celular, 64 px no tablet e
       80 px no desktop, e mais 50 px em cima e embaixo no tablet e no desktop (segundo pedido). No celular
       fica em 32 px, para a página caber na meta O1. */
    .secao-home {
      padding-block: var(--espaco-6);
    }
    @media (min-width: 768px) {
      .secao-home {
        padding-block: calc(var(--espaco-8) + 50px);
      }
    }
    @media (min-width: 1024px) {
      .secao-home {
        padding-block: calc(5rem + 50px);
      }
    }
    /* "Nossas soluções" com a foto do galpão ao fundo (pedido do usuário), sob o fundo do tema. */
    .secao-home--foto {
      position: relative;
      isolation: isolate;
      overflow: hidden;
    }
    .secao-home--foto::before {
      content: '';
      position: absolute;
      inset: 0;
      z-index: -1;
      background:
        linear-gradient(
          color-mix(in srgb, var(--cor-fundo) var(--cobertura-secao), transparent),
          color-mix(in srgb, var(--cor-fundo) var(--cobertura-secao), transparent)
        ),
        url('/img/log-warehouse.jpg') center / cover no-repeat;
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
