import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomePage } from './home.page';

describe('HomePage', () => {
  it('monta as seções na ordem do PRD (RF1.1), com os ids do site antigo', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const ids = Array.from(el.querySelectorAll('section[id]')).map((s) => s.id);
    expect(ids).toEqual(['topo', 'desafio', 'valor', 'solucoes', 'simulador', 'equipe', 'contato']);
  });

  it('tem um único H1', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelectorAll('h1').length).toBe(1);
  });
});
