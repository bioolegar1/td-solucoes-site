// Endereço base do site publicado: vira o canonical, o `og:url` e o `og:image` (prévia do link no
// WhatsApp e nas redes). Ordem: `SITE_URL`; na Vercel, o domínio de produção do projeto
// (`VERCEL_PROJECT_PRODUCTION_URL`, variável de sistema da Vercel, sem protocolo); senão, o domínio
// da TD.
const PADRAO = 'https://tdsolucoeslogisticas.com.br';

/** @param {Record<string, string | undefined>} env */
export function enderecoDoSite(env) {
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const bruto = env.SITE_URL?.trim() || (vercel ? `https://${vercel}` : PADRAO);
  const endereco = bruto.replace(/\/+$/, '');
  if (!/^https:\/\/[^/\s]+$/.test(endereco)) {
    throw new Error(`SITE_URL inválido: use https://dominio, sem caminho (recebido: ${bruto}).`);
  }
  return endereco;
}
