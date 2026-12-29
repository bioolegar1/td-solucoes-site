import { SITE_URL } from './site.gerado';

/**
 * Marca de dado que a TD ainda não forneceu. A tarefa 10.0 procura este texto no build e falha se
 * algum continuar assim, a menos que o usuário autorize publicar sem o dado.
 */
export const PENDENTE = 'PENDENTE';

export const EMPRESA = {
  nome: 'TD Soluções Logísticas',
  // `original/index.html:900`.
  slogan: 'Sua parceira para uma logística mais eficiente.',
  // `original/index.html:18` (`og:description`).
  descricao:
    'Gestão logística e operacional para transportadoras e frotas: da coleta à comprovação, com processos padronizados e custo sob controle.',
  // Gerado no build (`scripts/endereco-site.mjs`): `SITE_URL`, o domínio de produção da Vercel ou o da TD.
  site: SITE_URL,
  // `original/index.html:935` (`_p=['55','67','99203','9037']`).
  whatsapp: '5567992039037',
  whatsappExibicao: '(67) 99203-9037',
  razaoSocial: PENDENTE,
  cnpj: PENDENTE,
  regiao: PENDENTE,
  email: PENDENTE,
  prazoResposta: PENDENTE,
  // Por quanto tempo a TD guarda as mensagens recebidas pelo formulário (política de privacidade).
  prazoGuardaContatos: PENDENTE,
} as const;
