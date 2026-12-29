import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { IconeWhatsappComponent } from '../../shared/icone-whatsapp.component';
import { whatsappUrl } from '../../shared/whatsapp';

/**
 * O único acesso fixo de contato do site (RF2.1). O `href` é calculado no prerender, então funciona
 * sem JavaScript (RF2.3). O espaço que ele ocupa no fim da página é reservado pelo rodapé.
 *
 * Ele começa escondido e o JavaScript o mostra em dois casos (RF2.2):
 * - depois de rolar meia tela: na primeira tela, o contato é o do topo ou da página;
 * - no fim da página, onde o rodapé reserva o espaço dele; assim a página curta o mostra logo.
 * Sem JavaScript ele não aparece e não cobre nada: o topo e o rodapé têm o link completo no HTML.
 */
@Component({
  selector: 'app-whatsapp-fab',
  imports: [IconeWhatsappComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      class="fab"
      [class.fab--visivel]="visivel()"
      [href]="url"
      target="_blank"
      rel="noopener"
      aria-label="Falar no WhatsApp (abre em nova aba)"
    >
      <app-icone-whatsapp />
    </a>
  `,
  styles: `
    .fab {
      position: fixed;
      right: var(--margem-lateral);
      bottom: calc(var(--margem-lateral) + env(safe-area-inset-bottom));
      z-index: 20;
      display: grid;
      place-items: center;
      width: var(--tamanho-fab);
      height: var(--tamanho-fab);
      border-radius: 50%;
      background: var(--cor-whatsapp);
      color: var(--cor-sobre-whatsapp);
      box-shadow: 0 14px 30px -12px rgba(0, 0, 0, 0.45);
      transition:
        opacity var(--duracao-media) var(--curva-padrao),
        transform var(--duracao-media) var(--curva-padrao),
        visibility var(--duracao-media);
    }
    .fab:not(.fab--visivel) {
      visibility: hidden;
      opacity: 0;
      transform: translateY(1rem);
    }
  `,
})
export class WhatsappFabComponent {
  protected readonly url = whatsappUrl('fab');
  protected readonly visivel = signal(false);

  constructor() {
    const destruir = inject(DestroyRef);
    afterNextRender(() => {
      const conferir = () => {
        const fim = document.documentElement.scrollHeight - window.innerHeight;
        this.visivel.set(window.scrollY > window.innerHeight / 2 || fim - window.scrollY <= 16);
      };
      // A altura muda ao trocar de rota e quando as imagens carregam: o observador cobre os dois.
      const observador = new ResizeObserver(conferir);
      observador.observe(document.body);
      window.addEventListener('scroll', conferir, { passive: true });
      window.addEventListener('resize', conferir, { passive: true });
      destruir.onDestroy(() => {
        observador.disconnect();
        window.removeEventListener('scroll', conferir);
        window.removeEventListener('resize', conferir);
      });
    });
  }
}
