import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { PlatformLocation } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { LogoComponent } from '../../shared/logo.component';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';

const ehInicial = (url: string) => url.split(/[?#]/)[0] === '/';

/**
 * Cabeçalho no estilo do site antigo (`original/index.html:71-82`), a pedido do usuário (29/12/2026).
 * A partir do tablet ele fica preso no topo: transparente sobre o topo da página inicial, e opaco,
 * com desfoque e sombra, assim que a página desce. Uma carreta anda numa estrada dourada conforme a
 * rolagem, como o capacete de sistemaspillar.com.br.
 *
 * Logo e nome da marca em todas as larguras (RF2.6). No celular não há menu nem contato (RF2.1): o
 * único acesso fixo é o botão do WhatsApp. O menu e o botão "Fale com a gente" são só do desktop
 * (decisão do usuário, 29/12/2026).
 */
@Component({
  selector: 'app-site-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, LogoComponent, ThemeToggleComponent],
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.scss',
  host: {
    '[class.cabecalho--inicial]': 'naInicial()',
    '[class.cabecalho--rolado]': 'rolou()',
    '[class.cabecalho--subindo]': 'subindo()',
    '[style.--progresso]': 'progresso()',
  },
})
export class SiteHeaderComponent {
  // Âncoras da página inicial, com os ids do site antigo (`original/index.html:524-529`), para links
  // já compartilhados continuarem funcionando.
  protected readonly secoes = [
    { ancora: 'desafio', rotulo: 'O desafio' },
    { ancora: 'solucoes', rotulo: 'Soluções' },
    { ancora: 'simulador', rotulo: 'Simulador' },
    { ancora: 'valor', rotulo: 'Diferenciais' },
    { ancora: 'equipe', rotulo: 'Equipe' },
    { ancora: 'contato', rotulo: 'Contato' },
  ] as const;

  // Centro de cada roda da carreta, no `viewBox` de 48 × 20.
  protected readonly rodas = [7, 13, 38.5] as const;

  // O caminho vem da `PlatformLocation`, que já sabe a URL no prerender: a página inicial sai do
  // build com o cabeçalho transparente, sem piscar ao hidratar.
  protected readonly naInicial = toSignal(
    inject(Router).events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => ehInicial(e.urlAfterRedirects)),
    ),
    { initialValue: ehInicial(inject(PlatformLocation).pathname) },
  );

  protected readonly rolou = signal(false);
  protected readonly progresso = signal(0);
  // Subindo a página, a carreta vira para a esquerda (pedido do usuário).
  protected readonly subindo = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      let quadro = 0;
      let ultimoY = window.scrollY;
      const medir = () => {
        quadro = 0;
        const maximo = document.documentElement.scrollHeight - window.innerHeight;
        const y = window.scrollY;
        if (y !== ultimoY) this.subindo.set(y < ultimoY);
        ultimoY = y;
        this.rolou.set(y > 8);
        this.progresso.set(maximo > 0 ? Math.min(1, window.scrollY / maximo) : 0);
      };
      // Uma medida por quadro, no máximo.
      const agendar = () => {
        quadro ||= requestAnimationFrame(medir);
      };
      window.addEventListener('scroll', agendar, { passive: true });
      window.addEventListener('resize', agendar, { passive: true });
      medir();
      destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', agendar);
        window.removeEventListener('resize', agendar);
        cancelAnimationFrame(quadro);
      });
    });
  }
}
