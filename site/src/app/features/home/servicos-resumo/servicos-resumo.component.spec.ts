import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ServicosResumoComponent } from './servicos-resumo.component';

describe('ServicosResumoComponent', () => {
  it('tem um link para cada uma das 4 páginas de serviço', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ServicosResumoComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const hrefs = Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual([
      '/servicos/gestao-logistica-operacional',
      '/servicos/gestao-administrativa-financeira',
      '/servicos/gestao-documental',
      '/servicos/treinamentos-capacitacao',
    ]);
    expect(el.querySelectorAll('app-card').length).toBe(4);
  });
});
