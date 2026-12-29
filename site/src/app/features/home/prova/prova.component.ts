import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CLIENTES } from '../../../conteudo/clientes';
import { CONTATOS_EQUIPE } from '../../../conteudo/contatos-equipe.gerado';
import { DEPOIMENTOS } from '../../../conteudo/depoimentos';
import { EQUIPE } from '../../../conteudo/equipe';
import { CardComponent } from '../../../shared/card/card.component';
import { IconeWhatsappComponent } from '../../../shared/icone-whatsapp.component';
import { SectionHeaderComponent } from '../../../shared/section-header/section-header.component';
import { formatarTelefone, whatsappParaNumero } from '../../../shared/whatsapp';

/**
 * Prova (RF5.2, RF5.3): clientes, depoimentos e equipe. Clientes e depoimentos só aparecem quando há
 * algum autorizado; sem item, o bloco nem é renderizado. Título de `original/index.html:784`.
 */
@Component({
  selector: 'app-prova',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CardComponent, SectionHeaderComponent, IconeWhatsappComponent],
  templateUrl: './prova.component.html',
  styleUrl: './prova.component.scss',
})
export class ProvaComponent {
  readonly clientes = input(CLIENTES);
  readonly depoimentos = input(DEPOIMENTOS);
  /** WhatsApp de cada profissional, gerado no build a partir das variáveis de ambiente. */
  readonly contatos = input<Readonly<Record<string, string>>>(CONTATOS_EQUIPE);
  protected readonly equipe = EQUIPE;

  protected whatsapp(id: string, primeiroNome: string): { link: string; numero: string } | null {
    const numero = this.contatos()[id];
    if (!numero) return null;
    return {
      link: whatsappParaNumero(
        numero,
        `Olá, ${primeiroNome}! Vim pelo site da TD Soluções Logísticas e gostaria de conversar.`,
      ),
      numero: formatarTelefone(numero),
    };
  }
}
