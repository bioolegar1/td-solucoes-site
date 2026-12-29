import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CardComponent } from '../../../shared/card/card.component';
import { IconeWhatsappComponent } from '../../../shared/icone-whatsapp.component';
import { SectionHeaderComponent } from '../../../shared/section-header/section-header.component';
import { whatsappUrl } from '../../../shared/whatsapp';
import {
  brl,
  calcularSimulacao,
  ENTRADA_PADRAO,
  EntradaSimulacao,
  mensagemWhatsapp,
  numero,
  Organizacao,
  ROTULO_ORGANIZACAO,
} from './simulacao';

type CampoNumerico = Exclude<keyof EntradaSimulacao, 'org'>;

interface Controle {
  campo: CampoNumerico;
  rotulo: string;
  min: number;
  max: number;
  passo: number;
  exibir: (v: number) => string;
  anunciar: (v: number) => string;
}

/**
 * Simulador do site antigo (`original/index.html:691-746`), mesma conta e mesmos controles (F6).
 * Estado em signals; o resultado e o link do WhatsApp em `computed()`, então o HTML pré-renderizado
 * já sai com o cálculo da entrada padrão (RF6.3).
 */
@Component({
  selector: 'app-simulador',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CardComponent, SectionHeaderComponent, IconeWhatsappComponent],
  templateUrl: './simulador.component.html',
  styleUrl: './simulador.component.scss',
})
export class SimuladorComponent {
  protected readonly entrada = signal<EntradaSimulacao>(ENTRADA_PADRAO);
  protected readonly resultado = computed(() => calcularSimulacao(this.entrada()));
  protected readonly whatsapp = computed(() =>
    whatsappUrl('simulador', mensagemWhatsapp(this.entrada(), this.resultado())),
  );

  // Limites e passos de `original/index.html:702-715`.
  protected readonly controles: readonly Controle[] = [
    {
      campo: 'frota',
      rotulo: 'Veículos na frota',
      min: 1,
      max: 120,
      passo: 1,
      exibir: (v) => String(v),
      anunciar: (v) => `${v} ${v === 1 ? 'veículo' : 'veículos'}`,
    },
    {
      campo: 'viagens',
      rotulo: 'Viagens por mês',
      min: 10,
      max: 3000,
      passo: 10,
      exibir: numero,
      anunciar: (v) => `${numero(v)} viagens por mês`,
    },
    {
      campo: 'custo',
      rotulo: 'Custo operacional mensal',
      min: 5000,
      max: 600000,
      passo: 5000,
      exibir: brl,
      anunciar: brl,
    },
    {
      campo: 'horas',
      rotulo: 'Horas/semana com gestão e papelada',
      min: 2,
      max: 80,
      passo: 1,
      exibir: (v) => `${v}h`,
      anunciar: (v) => `${v} ${v === 1 ? 'hora' : 'horas'} por semana`,
    },
  ];

  protected readonly organizacoes = (Object.keys(ROTULO_ORGANIZACAO) as Organizacao[]).map(
    (org) => ({ org, rotulo: ROTULO_ORGANIZACAO[org] }),
  );

  protected readonly brl = brl;

  protected mudar(campo: CampoNumerico, evento: Event): void {
    const valor = Number((evento.target as HTMLInputElement).value);
    this.entrada.update((e) => ({ ...e, [campo]: valor }));
  }

  protected escolher(org: Organizacao): void {
    this.entrada.update((e) => ({ ...e, org }));
  }
}
