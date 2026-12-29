import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LogoComponent } from '../../shared/logo.component';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';

/**
 * Cabeçalho: logo e nome da marca em todas as larguras (RF2.6). Links das seções só a partir do
 * tablet; no celular fica só o botão de tema. Não há botão de contato aqui (RF2.1): o único acesso
 * fixo é o botão do WhatsApp.
 */
@Component({
  selector: 'app-site-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, LogoComponent, ThemeToggleComponent],
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.scss',
})
export class SiteHeaderComponent {
  // Âncoras da página inicial (tarefa 4.0), com os ids do site antigo (`original/index.html:524-529`),
  // para links já compartilhados continuarem funcionando.
  protected readonly secoes = [
    { ancora: 'desafio', rotulo: 'O desafio' },
    { ancora: 'solucoes', rotulo: 'Serviços' },
    { ancora: 'simulador', rotulo: 'Simulador' },
  ] as const;
}
