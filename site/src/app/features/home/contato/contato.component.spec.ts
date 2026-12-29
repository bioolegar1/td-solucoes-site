import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ContatoComponent } from './contato.component';

describe('ContatoComponent', () => {
  let http: HttpTestingController;

  function montar() {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(ContatoComponent);
    fixture.detectChanges();
    document.body.append(fixture.nativeElement);
    const el = fixture.nativeElement as HTMLElement;
    const campo = <T extends HTMLElement = HTMLInputElement>(id: string) =>
      el.querySelector<T>(`#${id}`)!;
    const preencher = (id: string, valor: string) => {
      const c = campo<HTMLInputElement | HTMLTextAreaElement>(id);
      c.value = valor;
      c.dispatchEvent(new Event('input'));
    };
    const enviar = () => {
      el.querySelector('form')!.dispatchEvent(new Event('submit'));
      fixture.detectChanges();
    };
    const preencherValido = () => {
      preencher('contato-nome', 'Ana Souza');
      preencher('contato-email', 'ana@exemplo.com');
      preencher('contato-mensagem', 'Quero um diagnóstico da minha frota.');
      fixture.detectChanges();
    };
    return { fixture, el, campo, preencher, enviar, preencherValido };
  }

  // Se o `verify` falhar, o `TestBed` ainda precisa ser reiniciado; sem isso, a falha de um teste
  // derrubava todos os seguintes ("Cannot configure the test module…").
  afterEach(() => {
    document.body.innerHTML = '';
    try {
      http.verify();
    } finally {
      TestBed.resetTestingModule();
    }
  });

  it('tem os campos do formulário antigo, com rótulo e os obrigatórios marcados', () => {
    const { el } = montar();
    const rotulos = Array.from(el.querySelectorAll('.campo label')).map((l) =>
      l.textContent?.trim(),
    );

    expect(rotulos).toEqual([
      'Nome (obrigatório)',
      'Empresa',
      'E-mail (obrigatório)',
      'WhatsApp / Telefone',
      'Assunto',
      'Mensagem (obrigatório)',
    ]);
    const opcoes = Array.from(el.querySelectorAll('#contato-assunto option')).map((o) =>
      o.textContent?.trim(),
    );
    expect(opcoes[0]).toBe('Quero um diagnóstico da operação');
    expect(opcoes).toHaveLength(6);
  });

  it('obrigatórios vazios bloqueiam o envio e o foco vai para o primeiro campo com erro', () => {
    const { el, campo, enviar } = montar();

    enviar();

    http.expectNone('/api/contato');
    expect(document.activeElement).toBe(campo('contato-nome'));
    const nome = campo('contato-nome');
    expect(nome.getAttribute('aria-invalid')).toBe('true');
    const erro = el.querySelector(`#${nome.getAttribute('aria-describedby')}`);
    expect(erro?.textContent).toContain('Informe seu nome');
  });

  it.each(['sem-arroba', 'ana@empresa', 'a@b.c'])(
    'e-mail "%s" é recusado na tela, com a mesma regra da função, e o foco vai para ele',
    (valor) => {
      const { campo, preencher, preencherValido, enviar } = montar();
      preencherValido();
      preencher('contato-email', valor);

      enviar();

      http.expectNone('/api/contato');
      expect(document.activeElement).toBe(campo('contato-email'));
    },
  );

  it('decorridoMs leva o tempo desde que o formulário apareceu', () => {
    const agora = vi.spyOn(performance, 'now').mockReturnValue(1_000);
    const { fixture, preencherValido, enviar } = montar();
    TestBed.tick();
    preencherValido();
    agora.mockReturnValue(5_500);

    enviar();

    const pedido = http.expectOne('/api/contato');
    expect(pedido.request.body.decorridoMs).toBe(4_500);
    pedido.flush({ ok: true });
    fixture.detectChanges();
    agora.mockRestore();
  });

  it('400 da função com a tela válida mostra aviso próprio e o WhatsApp', () => {
    const { fixture, el, preencherValido, enviar } = montar();
    preencherValido();
    enviar();

    http
      .expectOne('/api/contato')
      .flush({ erro: 'dados_invalidos', campos: [] }, { status: 400, statusText: 'x' });
    fixture.detectChanges();

    const resultado = el.querySelector('[role=status]')!;
    expect(resultado.textContent).toContain('Não conseguimos validar os dados');
    expect(resultado.querySelector('a')?.getAttribute('href')).toMatch(/^https:\/\/wa\.me\//);
  });

  it('os obrigatórios têm aria-required', () => {
    const { campo } = montar();

    for (const id of ['contato-nome', 'contato-email', 'contato-mensagem']) {
      expect(campo(id).getAttribute('aria-required')).toBe('true');
    }
    expect(campo('contato-empresa').getAttribute('aria-required')).toBeNull();
  });

  it('o link do WhatsApp nas falhas abre em nova aba, com aviso e rel="noopener"', () => {
    const { fixture, el, preencherValido, enviar } = montar();
    preencherValido();
    enviar();

    http.expectOne('/api/contato').flush({ erro: 'x' }, { status: 502, statusText: 'x' });
    fixture.detectChanges();

    const link = el.querySelector<HTMLAnchorElement>('[role=status] a')!;
    expect(link.target).toBe('_blank');
    expect(link.rel).toContain('noopener');
    expect(link.textContent).toContain('(abre em nova aba)');
  });

  it('com só o e-mail errado, o foco vai para o e-mail', () => {
    const { campo, preencher, preencherValido, enviar } = montar();
    preencherValido();
    preencher('contato-email', 'sem-arroba');

    enviar();

    http.expectNone('/api/contato');
    expect(document.activeElement).toBe(campo('contato-email'));
  });

  it('texto só com espaços conta como vazio', () => {
    const { campo, preencher, preencherValido, enviar } = montar();
    preencherValido();
    preencher('contato-mensagem', '              ');

    enviar();

    http.expectNone('/api/contato');
    expect(document.activeElement).toBe(campo('contato-mensagem'));
  });

  it('durante o envio o botão fica bloqueado e mostra "Enviando…"; envio válido manda os dados com trim', () => {
    const { fixture, el, preencher, preencherValido, enviar } = montar();
    preencherValido();
    preencher('contato-nome', '  Ana Souza  ');

    enviar();
    const botao = el.querySelector<HTMLButtonElement>('button[type=submit]')!;
    // aria-disabled, e não disabled: o botão continua com o foco do teclado durante o envio.
    expect(botao.getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement === botao || !botao.disabled).toBe(true);
    expect(botao.textContent?.trim()).toBe('Enviando…');

    const pedido = http.expectOne('/api/contato');
    expect(pedido.request.body).toMatchObject({
      nome: 'Ana Souza',
      email: 'ana@exemplo.com',
      assunto: 'diagnostico',
      website: '',
    });
    expect(typeof pedido.request.body.decorridoMs).toBe('number');
    pedido.flush({ ok: true });
    fixture.detectChanges();

    expect(botao.getAttribute('aria-disabled')).toBeNull();
    expect(el.querySelector('[role=status]')?.textContent).toContain('Mensagem enviada');
  });

  it('enviar de novo enquanto envia não gera outra requisição', () => {
    const { preencherValido, enviar } = montar();
    preencherValido();

    enviar();
    enviar();

    http.expectOne('/api/contato').flush({ ok: true });
  });

  it.each([
    [429, 'limite'],
    [502, 'erro'],
  ])('resposta %d mostra o WhatsApp como alternativa', (status) => {
    const { fixture, el, preencherValido, enviar } = montar();
    preencherValido();
    enviar();

    http.expectOne('/api/contato').flush({ erro: 'x' }, { status, statusText: 'x' });
    fixture.detectChanges();

    const link = el.querySelector<HTMLAnchorElement>('[role=status] a');
    expect(link?.href).toMatch(/^https:\/\/wa\.me\/5567992039037\?text=/);
  });

  it('sucesso não mostra o link do WhatsApp e limpa o formulário', () => {
    const { fixture, el, campo, preencherValido, enviar } = montar();
    preencherValido();
    enviar();

    http.expectOne('/api/contato').flush({ ok: true });
    fixture.detectChanges();

    expect(el.querySelector('[role=status] a')).toBeNull();
    expect(campo('contato-nome').value).toBe('');
  });

  it('tem o link da política de privacidade ao lado do envio (RF8.2)', () => {
    const { el } = montar();

    expect(el.querySelector('a[href="/politica-de-privacidade"]')?.textContent).toContain(
      'Política de privacidade',
    );
  });

  it('o campo armadilha fica fora do alcance de pessoas e de leitores de tela', () => {
    const { el } = montar();
    const armadilha = el.querySelector<HTMLInputElement>('input[name=website]')!;

    expect(armadilha.tabIndex).toBe(-1);
    expect(armadilha.getAttribute('autocomplete')).toBe('off');
    expect(armadilha.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
