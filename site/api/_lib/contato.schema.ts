import { z } from 'zod';

// Regras do formulário de contato (techspec, seção DTOs). O mesmo arquivo serve à função e ao
// formulário da tarefa 7.0, que importa o tipo e os limites daqui em vez de copiar as regras.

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

export const contatoSchema = z.object({
  nome: z.string().trim().min(LIMITES.nome.min).max(LIMITES.nome.max),
  empresa: z.string().trim().max(LIMITES.empresa.max).optional(),
  // `trim` antes do formato: um espaço colado ao e-mail não deve recusar o envio.
  email: z.string().trim().max(LIMITES.email.max).pipe(z.email()),
  telefone: z.string().trim().max(LIMITES.telefone.max).optional(),
  assunto: z.enum(ASSUNTOS),
  mensagem: z.string().trim().min(LIMITES.mensagem.min).max(LIMITES.mensagem.max),
  // Campo armadilha: escondido de pessoas, só robô preenche. Sem limite próprio (o corpo já tem
  // 10 KB), para um valor comprido também cair na armadilha e não revelar o campo num 400.
  website: z.string(),
  // Tempo entre o formulário aparecer e o envio, medido no navegador. Envio em menos de 3 s é
  // tratado como robô. É uma duração, e não uma hora: o relógio do visitante não interfere.
  decorridoMs: z.number().int().nonnegative(),
});

export type ContatoRequest = z.infer<typeof contatoSchema>;
