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
