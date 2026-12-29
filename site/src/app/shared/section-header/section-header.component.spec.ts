import { TestBed } from '@angular/core/testing';
import { SectionHeaderComponent } from './section-header.component';

describe('SectionHeaderComponent', () => {
  function montar(entradas: Record<string, unknown>) {
    const fixture = TestBed.createComponent(SectionHeaderComponent);
    for (const [nome, valor] of Object.entries(entradas))
      fixture.componentRef.setInput(nome, valor);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('mostra rótulo, título em h2 e subtítulo', () => {
    const el = montar({
      rotulo: 'Serviços',
      titulo: 'O que a TD faz',
      subtitulo: 'Quatro frentes',
    });

    expect(el.querySelector('.secao__rotulo')?.textContent?.trim()).toBe('Serviços');
    expect(el.querySelector('h2')?.textContent?.trim()).toBe('O que a TD faz');
    expect(el.querySelector('.secao__subtitulo')?.textContent?.trim()).toBe('Quatro frentes');
  });

  it('sem rótulo nem subtítulo, não deixa elementos vazios', () => {
    const el = montar({ titulo: 'Só título' });

    expect(el.querySelector('.secao__rotulo')).toBeNull();
    expect(el.querySelector('.secao__subtitulo')).toBeNull();
  });

  it('não é numerado por padrão', () => {
    const el = montar({ rotulo: 'Serviços', titulo: 'T' });

    expect(el.classList).not.toContain('secao--numerada');
  });

  it('numerada liga a classe que ativa o contador CSS', () => {
    const el = montar({ rotulo: 'Serviços', titulo: 'T', numerada: true });

    expect(el.classList).toContain('secao--numerada');
  });
});
