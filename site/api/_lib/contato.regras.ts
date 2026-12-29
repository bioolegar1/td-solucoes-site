// Regras do formulário de contato sem dependência nenhuma: a função (via `contato.schema.ts`) e o
// formulário do site (tarefa 7.0) leem daqui, para os limites nunca divergirem. Sem zod, para não
// levar a biblioteca ao navegador.

export const ASSUNTOS = [
  'diagnostico',
  'logistica',
  'administrativa',
  'documental',
  'treinamento',
  'outro',
] as const;

export type Assunto = (typeof ASSUNTOS)[number];

// Textos das opções do formulário antigo (`original/index.html:867-872`). O assunto do e-mail vem
// deste mapa, nunca do texto do visitante.
export const ROTULO_ASSUNTO: Record<Assunto, string> = {
  diagnostico: 'Quero um diagnóstico da operação',
  logistica: 'Gestão logística e operacional',
  administrativa: 'Gestão administrativa e financeira',
  documental: 'Gestão documental (CT-e / MDF-e)',
  treinamento: 'Treinamentos e capacitação',
  outro: 'Outro assunto',
};

export const LIMITES = {
  nome: { min: 2, max: 100 },
  empresa: { max: 120 },
  email: { max: 254 },
  telefone: { max: 30 },
  mensagem: { min: 10, max: 3000 },
} as const;

// Envio em menos que isso, contado desde que o formulário apareceu, é tratado como robô.
export const TEMPO_MINIMO_MS = 3000;

// Formato de e-mail: cópia da regra que o `z.email()` do zod 4 usa (`zod/v4/core`, `regexes.email`).
// O formulário do site valida com ela, sem levar o zod ao navegador; `contato.regras.spec.ts` avisa
// se o zod mudar a dele.
export const FORMATO_EMAIL =
  /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
