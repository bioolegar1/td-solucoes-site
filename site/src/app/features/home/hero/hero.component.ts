import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LogoComponent } from '../../../shared/logo.component';
import { whatsappUrl } from '../../../shared/whatsapp';

/**
 * Topo da página inicial. Textos de `original/index.html:561-563`. A foto do Thiago fica só na equipe
 * (RF1.4); aqui o fundo é a estrada (`log-highway.jpg`) coberta pelo fundo do tema, nos dois temas
 * (RF3.3).
 */
@Component({
  selector: 'app-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, LogoComponent],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
})
export class HeroComponent {
  protected readonly whatsapp = whatsappUrl('topo');
}
