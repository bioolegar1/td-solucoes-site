import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ThemeService } from '../../core/theme.service';

/**
 * Botão de alternância (WAI-ARIA "toggle button"): o nome fica fixo em "Tema escuro" e o estado vai
 * em `aria-pressed`. Trocar o nome junto com o estado faria o leitor de tela anunciar o contrário.
 */
@Component({
  selector: 'app-theme-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './theme-toggle.component.html',
  styleUrl: './theme-toggle.component.scss',
})
export class ThemeToggleComponent {
  private readonly tema = inject(ThemeService);

  protected readonly escuro = computed(() => this.tema.tema() === 'escuro');

  protected alternar(): void {
    this.tema.alternar();
  }
}
