import { TestBed } from '@angular/core/testing';
import { Cliente, Depoimento } from '../../../conteudo/tipos';
import { ProvaComponent } from './prova.component';

describe('ProvaComponent', () => {
  function montar(clientes: Cliente[], depoimentos: Depoimento[]): HTMLElement {
    const fixture = TestBed.createComponent(ProvaComponent);
    fixture.componentRef.setInput('clientes', clientes);
    fixture.componentRef.setInput('depoimentos', depoimentos);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('sem clientes nem depoimentos, não sobra título nem bloco vazio; a equipe continua', () => {
    const el = montar([], []);

    expect(el.querySelector('.prova__clientes')).toBeNull();
    expect(el.querySelector('.prova__depoimentos')).toBeNull();
    expect(el.textContent).not.toContain('Clientes');
    expect(el.textContent).not.toContain('Depoimentos');
    expect(el.querySelectorAll('.pessoa').length).toBe(2);
  });

  it('com clientes e depoimentos autorizados, mostra os dois blocos', () => {
    const el = montar(
      [{ nome: 'Transportadora Exemplo', autorizado: true }],
      [{ texto: 'Ótimo.', nome: 'Ana', cargo: 'Gerente', empresa: 'Frota X', autorizado: true }],
    );

    expect(el.querySelector('.prova__clientes')?.textContent).toContain('Transportadora Exemplo');
    expect(el.querySelector('.prova__depoimentos')?.textContent).toContain('Ana');
    expect(el.querySelector('.prova__depoimentos')?.textContent).toContain('Gerente, Frota X');
  });

  it('as fotos da equipe são thiago-team.jpg e daniela-team.jpg, com tamanho e carga sob demanda', () => {
    const fotos = Array.from(montar([], []).querySelectorAll('img'));

    expect(fotos.map((f) => f.getAttribute('src'))).toEqual([
      'img/thiago-team.jpg',
      'img/daniela-team.jpg',
    ]);
    for (const f of fotos) {
      expect(f.getAttribute('width')).toBeTruthy();
      expect(f.getAttribute('height')).toBeTruthy();
      expect(f.getAttribute('loading')).toBe('lazy');
      expect(f.getAttribute('alt')).toBeTruthy();
    }
  });
});

describe('ProvaComponent: WhatsApp de cada profissional', () => {
  function montarCom(contatos: Record<string, string>): HTMLElement {
    const fixture = TestBed.createComponent(ProvaComponent);
    fixture.componentRef.setInput('clientes', []);
    fixture.componentRef.setInput('depoimentos', []);
    fixture.componentRef.setInput('contatos', contatos);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('com o número configurado, o card mostra o número da pessoa como link para o WhatsApp dela', () => {
    const el = montarCom({ thiago: '5567900000001', daniela: '556733334444' });
    const links = el.querySelectorAll<HTMLAnchorElement>('.pessoa a[href*="wa.me"]');
    expect(links).toHaveLength(2);
    expect(links[1].textContent).toContain('(67) 3333-4444');
    expect(new URL(links[1].href).pathname).toBe('/556733334444');
    const link = el.querySelector<HTMLAnchorElement>('.pessoa a[href*="wa.me"]')!;

    expect(link.textContent).toContain('Chamar Thiago no WhatsApp');
    expect(link.target).toBe('_blank');
    expect(link.rel).toContain('noopener');
    const url = new URL(link.href);
    expect(url.pathname).toBe('/5567900000001');
    expect(url.searchParams.get('text')).toBe(
      'Olá, Thiago! Vim pelo site da TD Soluções Logísticas e gostaria de conversar.',
    );
    // O número aparece no card, formatado (pedido do usuário), e cada pessoa mostra o seu.
    expect(link.textContent).toContain('(67) 90000-0001');
  });

  // Pedido do usuário: no pé do card, um botão do WhatsApp (o mesmo do site, com o efeito no hover).
  it('o WhatsApp de cada pessoa é um botão do WhatsApp no pé do card', () => {
    const el = montarCom({ thiago: '5567900000001', daniela: '556733334444' });
    for (const link of el.querySelectorAll<HTMLAnchorElement>('.pessoa a[href*="wa.me"]')) {
      expect(link.classList).toContain('botao');
      expect(link.classList).toContain('botao--whatsapp');
      expect(link.querySelector('app-icone-whatsapp')).not.toBeNull();
    }
  });

  it('sem número configurado, a pessoa fica sem o botão', () => {
    const el = montarCom({ thiago: '5567900000001' });

    expect(el.querySelectorAll('.pessoa a[href*="wa.me"]')).toHaveLength(1);
    expect(montarCom({}).querySelectorAll('.pessoa a[href*="wa.me"]')).toHaveLength(0);
  });
});
