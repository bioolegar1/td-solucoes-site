import { TestBed } from '@angular/core/testing';
import { SimuladorComponent } from './simulador.component';

describe('SimuladorComponent', () => {
  function montar() {
    const fixture = TestBed.createComponent(SimuladorComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, el };
  }

  const texto = (el: HTMLElement, seletor: string) =>
    el.querySelector(seletor)?.textContent?.replace(/\s+/g, ' ').trim();
  const mensagemDoBotao = (el: HTMLElement) =>
    new URL(el.querySelector<HTMLAnchorElement>('.simulador__cta')!.href).searchParams.get('text');

  it('o valor inicial vem do cálculo, e não de texto fixo (RF6.3)', () => {
    const { el } = montar();

    expect(texto(el, '.simulador__economia')).toBe('R$ 4.097 – R$ 7.416');
    expect(texto(el, '.simulador__anual')).toBe('≈ R$ 49.166 – R$ 88.992 por ano');
    expect(texto(el, '.simulador__horas')).toBe('29h');
    expect(texto(el, '.simulador__erros')).toBe('até 35%');
  });

  it('os controles têm os limites, passos e valores iniciais do site antigo', () => {
    const { el } = montar();
    const faixas = Array.from(el.querySelectorAll<HTMLInputElement>('input[type=range]')).map(
      (i) => [i.min, i.max, i.step, i.value],
    );

    expect(faixas).toEqual([
      ['1', '120', '1', '12'],
      ['10', '3000', '10', '180'],
      ['5000', '600000', '5000', '80000'],
      ['2', '80', '1', '15'],
    ]);
  });

  it('cada controle tem rótulo visível e valor anunciado com unidade', () => {
    const { el } = montar();
    const custo = el.querySelector<HTMLInputElement>('#sim-custo')!;

    expect(el.querySelector('label[for="sim-custo"]')?.textContent).toContain(
      'Custo operacional mensal',
    );
    expect(custo.getAttribute('aria-valuetext')).toBe('R$ 80.000');
    expect(el.querySelector('#sim-frota')?.getAttribute('aria-valuetext')).toBe('12 veículos');
    expect(el.querySelector('#sim-horas')?.getAttribute('aria-valuetext')).toBe(
      '15 horas por semana',
    );
  });

  it('mudar um controle atualiza o resultado e o link do WhatsApp', () => {
    const { fixture, el } = montar();
    const viagens = el.querySelector<HTMLInputElement>('#sim-viagens')!;

    viagens.value = '1200';
    viagens.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(texto(el, '.simulador__economia')).toBe('R$ 4.342 – R$ 7.960');
    expect(mensagemDoBotao(el)).toContain('• Viagens/mês: 1.200');
    expect(mensagemDoBotao(el)).toContain('economia de R$ 4.342 a R$ 7.960 por mês');
  });

  it('os botões de organização usam aria-pressed e mudam o cálculo', () => {
    const { fixture, el } = montar();
    const botoes = Array.from(el.querySelectorAll<HTMLButtonElement>('.simulador__org button'));

    expect(botoes.map((b) => [b.textContent?.trim(), b.getAttribute('aria-pressed')])).toEqual([
      ['Baixa', 'false'],
      ['Média', 'true'],
      ['Boa', 'false'],
    ]);

    botoes[0].click();
    fixture.detectChanges();

    expect(botoes[0].getAttribute('aria-pressed')).toBe('true');
    expect(botoes[1].getAttribute('aria-pressed')).toBe('false');
    expect(texto(el, '.simulador__economia')).toBe('R$ 5.697 – R$ 11.416');
    expect(mensagemDoBotao(el)).toContain('• Organização hoje: Baixa');
  });

  it('a nota de estimativa fica junto do resultado (RF6.6)', () => {
    const { el } = montar();

    expect(el.querySelector('.simulador__resultado .simulador__nota')?.textContent).toContain(
      'Projeção estimada com base em médias do setor.',
    );
  });
});
