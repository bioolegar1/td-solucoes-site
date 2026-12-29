import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { SiteFooterComponent } from './layout/site-footer/site-footer.component';
import { SiteHeaderComponent } from './layout/site-header/site-header.component';
import { WhatsappFabComponent } from './layout/whatsapp-fab/whatsapp-fab.component';

@Component({
  imports: [RouterOutlet, SiteHeaderComponent, SiteFooterComponent, WhatsappFabComponent],
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);

  // Com `<base href="/">`, um `href="#conteudo"` solto levaria à página inicial. O link aponta para
  // a própria página, e o valor sai certo no HTML pré-renderizado de cada rota.
  protected readonly pularPara = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => `${this.router.url.split('#')[0]}#conteudo`),
    ),
    { initialValue: '#conteudo' },
  );
}
