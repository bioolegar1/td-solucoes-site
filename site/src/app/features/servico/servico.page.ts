import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { servicoPorSlug } from '../../conteudo/servicos';
import { SeoService } from '../../core/seo.service';

// Provisória: o corpo da página de serviço e a 404 de slug desconhecido entram na tarefa 8.0.
@Component({
  selector: 'app-servico-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="envoltorio pagina">
    <h1>{{ servico?.titulo ?? 'Serviço não encontrado' }}</h1>
  </div>`,
})
export class ServicoPage {
  private readonly slug = inject(ActivatedRoute).snapshot.paramMap.get('slug') ?? '';
  protected readonly servico = servicoPorSlug(this.slug);

  constructor() {
    const seo = inject(SeoService);
    if (this.servico) {
      seo.definir({ ...this.servico.seo, caminho: `/servicos/${this.servico.slug}` });
    } else {
      seo.definir({
        titulo: 'Serviço não encontrado',
        descricao: 'Este serviço não existe.',
        caminho: `/servicos/${this.slug}`,
        indexar: false,
      });
    }
  }
}
