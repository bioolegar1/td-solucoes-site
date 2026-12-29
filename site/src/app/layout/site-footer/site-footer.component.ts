import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EMPRESA, PENDENTE } from '../../conteudo/empresa';
import { LogoComponent } from '../../shared/logo.component';
import { whatsappUrl } from '../../shared/whatsapp';

/** Rodapé com os dados da empresa (RF5.1) e o link para a política de privacidade (RF8.1). */
@Component({
  selector: 'app-site-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, LogoComponent],
  templateUrl: './site-footer.component.html',
  styleUrl: './site-footer.component.scss',
})
export class SiteFooterComponent {
  protected readonly empresa = EMPRESA;
  protected readonly emailInformado = EMPRESA.email !== PENDENTE;
  protected readonly whatsapp = whatsappUrl('rodape');
  protected readonly ano = new Date().getFullYear();
}
