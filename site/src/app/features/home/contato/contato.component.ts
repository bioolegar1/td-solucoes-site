import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import type { ContatoRequest } from '../../../../../api/_lib/contato.schema';
import {
  ASSUNTOS,
  FORMATO_EMAIL,
  LIMITES,
  ROTULO_ASSUNTO,
  type Assunto,
} from '../../../../../api/_lib/contato.regras';
import { EMPRESA, PENDENTE } from '../../../conteudo/empresa';
import { ContatoService, type ResultadoEnvio } from '../../../core/contato.service';
import { CardComponent } from '../../../shared/card/card.component';
import { IconeWhatsappComponent } from '../../../shared/icone-whatsapp.component';
import { SectionHeaderComponent } from '../../../shared/section-header/section-header.component';
import { whatsappUrl } from '../../../shared/whatsapp';

type Campo = 'nome' | 'empresa' | 'email' | 'telefone' | 'mensagem';

// As mesmas regras da função (`api/_lib/contato.regras.ts`), sempre sobre o texto sem espaços nas
// pontas, como o `trim` do schema.
const aparado = (c: AbstractControl) => String(c.value ?? '').trim();
const obrigatorio: ValidatorFn = (c) => (aparado(c) ? null : { obrigatorio: true });
const minimo =
  (n: number): ValidatorFn =>
  (c) => {
    const v = aparado(c);
    return v && v.length < n ? { minimo: n } : null;
  };
const maximo =
  (n: number): ValidatorFn =>
  (c) =>
    aparado(c).length > n ? { maximo: n } : null;
// Mesma regra de e-mail da função (`FORMATO_EMAIL`), para a tela não aceitar o que a função recusa.
const email: ValidatorFn = (c): ValidationErrors | null => {
  const v = aparado(c);
  return v && !FORMATO_EMAIL.test(v) ? { email: true } : null;
};

const MENSAGENS: Record<Campo, Record<string, string>> = {
  nome: {
    obrigatorio: 'Informe seu nome.',
    minimo: `O nome precisa de pelo menos ${LIMITES.nome.min} letras.`,
    maximo: `Use até ${LIMITES.nome.max} caracteres.`,
  },
  empresa: { maximo: `Use até ${LIMITES.empresa.max} caracteres.` },
  email: {
    obrigatorio: 'Informe seu e-mail.',
    email: 'Confira o e-mail: ele precisa ter o formato nome@empresa.com.br.',
    maximo: `Use até ${LIMITES.email.max} caracteres.`,
  },
  telefone: { maximo: `Use até ${LIMITES.telefone.max} caracteres.` },
  mensagem: {
    obrigatorio: 'Escreva sua mensagem.',
    minimo: `Conte um pouco mais: pelo menos ${LIMITES.mensagem.min} caracteres.`,
    maximo: `Use até ${LIMITES.mensagem.max.toLocaleString('pt-BR')} caracteres.`,
  },
};

// Ordem dos campos na tela: o foco vai para o primeiro com erro.
const ORDEM: readonly Campo[] = ['nome', 'empresa', 'email', 'telefone', 'mensagem'];

/**
 * Formulário de contato (RF2.4, RF2.5, RF8.2). Campos e obrigatórios de `original/index.html:844-878`;
 * envio para `/api/contato` com 4 resultados. Nos de falha, o WhatsApp aparece como alternativa.
 */
@Component({
  selector: 'app-contato',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CardComponent,
    SectionHeaderComponent,
    IconeWhatsappComponent,
  ],
  templateUrl: './contato.component.html',
  styleUrl: './contato.component.scss',
})
export class ContatoComponent {
  private readonly contato = inject(ContatoService);
  private readonly destruir = inject(DestroyRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  protected readonly assuntos = ASSUNTOS.map((valor) => ({ valor, rotulo: ROTULO_ASSUNTO[valor] }));
  protected readonly prazo = EMPRESA.prazoResposta === PENDENTE ? null : EMPRESA.prazoResposta;
  protected readonly whatsapp = whatsappUrl('contato');
  protected readonly whatsappExibicao = EMPRESA.whatsappExibicao;

  protected readonly form = inject(FormBuilder).nonNullable.group({
    nome: ['', [obrigatorio, minimo(LIMITES.nome.min), maximo(LIMITES.nome.max)]],
    empresa: ['', [maximo(LIMITES.empresa.max)]],
    email: ['', [obrigatorio, email, maximo(LIMITES.email.max)]],
    telefone: ['', [maximo(LIMITES.telefone.max)]],
    assunto: ['diagnostico' as Assunto],
    mensagem: ['', [obrigatorio, minimo(LIMITES.mensagem.min), maximo(LIMITES.mensagem.max)]],
    // Armadilha: escondida de pessoas e de leitores de tela; só robô preenche.
    website: [''],
  });

  // `incompleto`: a tela achou erro e nada foi enviado. `invalido`: a tela aceitou e a função recusou.
  protected readonly estado = signal<'pronto' | 'incompleto' | 'enviando' | ResultadoEnvio>(
    'pronto',
  );
  protected readonly enviando = computed(() => this.estado() === 'enviando');
  protected readonly tentou = signal(false);

  // Momento em que a seção apareceu na tela (relógio do navegador, só para medir a duração).
  private inicio: number | null = null;

  constructor() {
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') {
        this.inicio = performance.now();
        return;
      }
      const observador = new IntersectionObserver((entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          this.inicio = performance.now();
          observador.disconnect();
        }
      });
      observador.observe(this.host.nativeElement);
      this.destruir.onDestroy(() => observador.disconnect());
    });
    // Mudar um campo depois de um resultado apaga a mensagem antiga.
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      if (this.estado() !== 'enviando' && this.estado() !== 'pronto') this.estado.set('pronto');
    });
  }

  protected erro(campo: Campo): string | null {
    const controle = this.form.controls[campo];
    if (!controle.errors || !(controle.touched || this.tentou())) return null;
    const chave = Object.keys(controle.errors)[0];
    return MENSAGENS[campo][chave] ?? null;
  }

  protected enviar(): void {
    if (this.enviando()) return;
    this.tentou.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.estado.set('incompleto');
      this.focarPrimeiroErro();
      return;
    }

    const v = this.form.getRawValue();
    const dados: ContatoRequest = {
      nome: v.nome.trim(),
      empresa: v.empresa.trim() || undefined,
      email: v.email.trim(),
      telefone: v.telefone.trim() || undefined,
      assunto: v.assunto,
      mensagem: v.mensagem.trim(),
      website: v.website,
      decorridoMs: Math.max(0, Math.round(performance.now() - (this.inicio ?? performance.now()))),
    };
    this.estado.set('enviando');
    this.contato
      .enviar(dados)
      .pipe(takeUntilDestroyed(this.destruir))
      .subscribe((resultado) => {
        if (resultado === 'enviado') {
          // Sem emitir `valueChanges`, para o reset não apagar a mensagem de enviado.
          this.form.reset(undefined, { emitEvent: false });
          this.tentou.set(false);
        }
        this.estado.set(resultado);
      });
  }

  private focarPrimeiroErro(): void {
    const campo = ORDEM.find((c) => this.form.controls[c].invalid);
    if (campo) this.host.nativeElement.querySelector<HTMLElement>(`#contato-${campo}`)?.focus();
  }
}
