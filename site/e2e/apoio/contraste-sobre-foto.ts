import type { Locator, Page } from '@playwright/test';

export interface MedidaSobreFoto {
  texto: string;
  minimo: number;
  exigido: number;
}

/**
 * Contraste real do texto sobre um fundo com foto: esconde o texto, fotografa só o fundo e, para cada
 * linha de texto, pega o pior contraste entre a cor do texto e todos os pixels atrás dela. O axe não
 * mede texto sobre imagem; esta medida cobre o caso.
 */
export async function contrasteSobreFoto(
  page: Page,
  area: Locator,
  seletorArea: string,
): Promise<MedidaSobreFoto[]> {
  // Textos com fundo próprio (botões e o selo da foto) ficam de fora: o fundo deles é opaco.
  const alvos = await area.evaluate((raiz) => {
    const lista: { texto: string; cor: string; grande: boolean; caixas: DOMRect[] }[] = [];
    const percurso = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    for (let no = percurso.nextNode(); no; no = percurso.nextNode()) {
      const texto = no.textContent!.trim();
      const pai = no.parentElement!;
      if (!texto || pai.closest('.botao, .foto, .so-leitor, app-voltar-link, app-logo')) continue;
      const estilo = getComputedStyle(pai);
      const px = parseFloat(estilo.fontSize);
      const negrito = Number(estilo.fontWeight) >= 700;
      const faixa = document.createRange();
      faixa.selectNodeContents(no);
      lista.push({
        texto: texto.slice(0, 30),
        cor: estilo.color,
        grande: px >= 24 || (px >= 18.66 && negrito),
        caixas: [...faixa.getClientRects()],
      });
    }
    return lista.map((a) => ({
      ...a,
      caixas: a.caixas.map((r) => ({ x: r.x, y: r.y, w: r.width, h: r.height })),
    }));
  });

  await page.addStyleTag({
    content: `${seletorArea} * { color: transparent !important; text-shadow: none !important; }`,
  });
  const png = (await page.screenshot({ animations: 'disabled' })).toString('base64');

  return page.evaluate(
    async ({ png, alvos }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${png}`;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const escala = img.width / window.innerWidth;

      const lin = (c: number) => {
        const v = c / 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      };
      const lum = (r: number, g: number, b: number) =>
        0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      const razao = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

      return alvos.map((alvo) => {
        const [r, g, b] = alvo.cor.match(/\d+(\.\d+)?/g)!.map(Number);
        const lt = lum(r, g, b);
        let minimo = Infinity;
        for (const c of alvo.caixas) {
          const dados = ctx.getImageData(
            Math.round(c.x * escala),
            Math.round(c.y * escala),
            Math.max(1, Math.round(c.w * escala)),
            Math.max(1, Math.round(c.h * escala)),
          ).data;
          for (let i = 0; i < dados.length; i += 4) {
            minimo = Math.min(minimo, razao(lt, lum(dados[i], dados[i + 1], dados[i + 2])));
          }
        }
        return {
          texto: alvo.texto,
          minimo: Number(minimo.toFixed(2)),
          exigido: alvo.grande ? 3 : 4.5,
        };
      });
    },
    { png, alvos },
  );
}
