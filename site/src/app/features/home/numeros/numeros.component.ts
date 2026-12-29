import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Faixa de números do site antigo (`original/index.html:678-690`, estilo `:178-185`), de volta a pedido
 * do usuário (29/12/2026) e corrigida por ele: 4 frentes (o site lista 4, e o original dizia 3),
 * 24/7 (confirmado pelo usuário), 100% sob medida e especialistas dedicados, sem quantidade.
 */
@Component({
  selector: 'app-numeros',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="numeros">
      <ul class="envoltorio numeros__lista" role="list">
        <li class="numeros__item">
          <span class="numeros__valor">4</span>
          <span class="numeros__rotulo">Frentes de gestão</span>
        </li>
        <li class="numeros__item">
          <span class="numeros__valor">24<span class="numeros__unidade">/7</span></span>
          <span class="numeros__rotulo">Acompanhamento da operação</span>
        </li>
        <li class="numeros__item">
          <span class="numeros__valor">100<span class="numeros__unidade">%</span></span>
          <span class="numeros__rotulo">Sob medida à frota</span>
        </li>
        <li class="numeros__item">
          <span class="numeros__valor numeros__valor--icone" aria-hidden="true">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <path d="M9 11a4 4 0 1 0 0-8a4 4 0 0 0 0 8" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </span>
          <span class="numeros__rotulo">Especialistas dedicados</span>
        </li>
      </ul>
    </div>
  `,
  styles: `
    .numeros {
      position: relative;
      isolation: isolate;
      overflow: hidden;
      padding-block: var(--espaco-5);
      background: var(--cor-fundo-alt);
    }
    // Foto do caminhão bem apagada ao fundo, como no original (16%).
    .numeros::before {
      content: '';
      position: absolute;
      inset: 0;
      z-index: -1;
      background: url('/img/log-truck-tall.jpg') center / cover no-repeat;
      opacity: 0.1;
    }
    .numeros__lista {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: var(--espaco-4) var(--espaco-3);
      list-style: none;
      text-align: center;
    }
    .numeros__item {
      display: grid;
      justify-items: center;
      align-content: start;
      gap: var(--espaco-2);
    }
    .numeros__valor {
      font-family: var(--fonte-display);
      font-size: clamp(2rem, 1.4rem + 3vw, 3.8rem);
      line-height: 1;
      color: var(--cor-texto);
    }
    .numeros__unidade {
      color: var(--cor-destaque-texto);
    }
    .numeros__valor--icone {
      display: grid;
      place-items: center;
      height: clamp(2rem, 1.4rem + 3vw, 3.8rem);
      color: var(--cor-destaque-texto);
    }
    .numeros__valor--icone svg {
      width: 2.4rem;
      height: 2.4rem;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.75;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .numeros__rotulo {
      font-size: var(--texto-pequeno);
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--cor-texto-suave);
    }
    @media (min-width: 768px) {
      .numeros {
        padding-block: var(--espaco-7);
      }
      .numeros__lista {
        grid-template-columns: repeat(4, 1fr);
      }
    }
  `,
})
export class NumerosComponent {}
