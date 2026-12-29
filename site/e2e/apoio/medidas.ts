import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

// Medidas do diagnóstico reaproveitadas pelas tarefas 4.0, 8.0 e 10.0 (PRD O3 e O7).

/** Elementos com texto próprio visível abaixo de 14 px. */
export function textosMenoresQue14(page: Page) {
  return page.evaluate(() => {
    const achados: { texto: string; px: number }[] = [];
    const percurso = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let no = percurso.nextNode(); no; no = percurso.nextNode()) {
      const texto = no.textContent!.trim();
      const pai = no.parentElement;
      if (!texto || !pai || pai.closest('svg, script, style')) continue;
      // Texto só para leitor de tela (`.so-leitor`, caixa de 1 px): não aparece na tela.
      const caixaDoPai = pai.getBoundingClientRect();
      if (caixaDoPai.width <= 1 && caixaDoPai.height <= 1) continue;
      const estilo = getComputedStyle(pai);
      const faixa = document.createRange();
      faixa.selectNodeContents(no);
      const visivel = [...faixa.getClientRects()].some((r) => r.width > 1 && r.height > 1);
      if (!visivel || estilo.visibility === 'hidden') continue;
      const px = parseFloat(estilo.fontSize);
      if (px < 14) achados.push({ texto: texto.slice(0, 40), px });
    }
    return achados;
  });
}

/** Links, botões e campos visíveis com largura ou altura abaixo de 44 px. */
export function alvosMenoresQue44(page: Page) {
  return page.evaluate(() => {
    const achados: { alvo: string; w: number; h: number }[] = [];
    for (const el of document.querySelectorAll<HTMLElement>(
      'a[href], button, input:not([type=hidden]), select, textarea, [role=button]',
    )) {
      // Dentro de `aria-hidden` (como o campo armadilha do formulário) não é alvo de ninguém.
      if (el.closest('[aria-hidden="true"]')) continue;
      const r = el.getBoundingClientRect();
      const estilo = getComputedStyle(el);
      if (r.width <= 1 || r.height <= 1 || estilo.visibility === 'hidden') continue;
      if (r.width < 44 || r.height < 44) {
        const alvo = (el.textContent!.trim() || el.getAttribute('aria-label') || el.tagName).slice(
          0,
          40,
        );
        achados.push({ alvo, w: Math.round(r.width), h: Math.round(r.height) });
      }
    }
    return achados;
  });
}

export function temRolagemLateral(page: Page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
}

/** Violações `serious` e `critical` do axe (WCAG 2.x A e AA). */
export async function violacoesGraves(page: Page) {
  const resultado = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  return resultado.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => ({ id: v.id, impacto: v.impact, alvos: v.nodes.map((n) => n.target.join(' ')) }));
}

/** Abre a página já no tema pedido (o script do index.html lê `td-theme`). */
export async function abrirNoTema(page: Page, caminho: string, tema: 'light' | 'dark') {
  await page.addInitScript((t) => localStorage.setItem('td-theme', t), tema);
  await page.goto(caminho);
  await page.evaluate(() => document.fonts.ready);
}
