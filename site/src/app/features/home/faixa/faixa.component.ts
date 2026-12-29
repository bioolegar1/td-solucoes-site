import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

/**
 * Faixa amarela e preta do site antigo (`original/index.html:598-603`), de volta a pedido do usuário
 * (29/12/2026). Para quem lê ou se distrai com movimento (WCAG 2.2.2), ela para com o botão, ao passar
 * o mouse ou ao receber o foco, e fica parada com "reduzir movimento". A lista se repete duas vezes
 * para o giro não ter emenda; a cópia fica escondida do leitor de tela.
 */
@Component({
  selector: 'app-faixa',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './faixa.component.html',
  styleUrl: './faixa.component.scss',
})
export class FaixaComponent {
  // Itens de `original/index.html:600`.
  protected readonly itens = [
    'Coletas & Entregas',
    'Controle de Frota',
    'CT-e & MDF-e',
    'Monitoramento de Viagens',
    'Desempenho Operacional',
    'Indicadores',
  ];

  protected readonly pausada = signal(false);

  protected alternar(): void {
    this.pausada.update((p) => !p);
  }
}
