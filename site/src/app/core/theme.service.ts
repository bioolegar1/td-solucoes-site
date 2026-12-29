import { DOCUMENT, Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type Tema = 'claro' | 'escuro';

const CHAVE = 'td-theme';

// Valores do atributo e do localStorage: os mesmos do site antigo (`original/index.html:6`),
// para quem já escolheu um tema lá não perder a escolha.
const ATRIBUTO: Record<Tema, 'light' | 'dark'> = { claro: 'light', escuro: 'dark' };

/**
 * O tema inicial é aplicado pelo script inline do `index.html`, antes do Angular.
 * Este serviço só lê o que já está no `<html>` e cuida das trocas.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly documento = inject(DOCUMENT);
  private readonly noNavegador = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly temaAtual = signal<Tema>(
    this.documento.documentElement.getAttribute('data-theme') === 'dark' ? 'escuro' : 'claro',
  );
  readonly tema = this.temaAtual.asReadonly();

  alternar(): void {
    this.definir(this.temaAtual() === 'escuro' ? 'claro' : 'escuro');
  }

  private definir(tema: Tema): void {
    this.temaAtual.set(tema);
    this.documento.documentElement.setAttribute('data-theme', ATRIBUTO[tema]);
    if (!this.noNavegador) return;
    try {
      localStorage.setItem(CHAVE, ATRIBUTO[tema]);
    } catch {
      // Navegação privada ou armazenamento bloqueado: a troca vale só nesta visita.
    }
  }
}
