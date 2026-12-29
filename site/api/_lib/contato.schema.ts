import { z } from 'zod';
import { ASSUNTOS, FORMATO_EMAIL, LIMITES } from './contato.regras.ts';

export {
  ASSUNTOS,
  LIMITES,
  ROTULO_ASSUNTO,
  TEMPO_MINIMO_MS,
  FORMATO_EMAIL,
  type Assunto,
} from './contato.regras.ts';

// Schema do formulário de contato (techspec, seção DTOs). Os limites vêm de `contato.regras.ts`,
// que o formulário do site também usa; o site importa daqui só o tipo `ContatoRequest`.

export const contatoSchema = z.object({
  nome: z.string().trim().min(LIMITES.nome.min).max(LIMITES.nome.max),
  empresa: z.string().trim().max(LIMITES.empresa.max).optional(),
  // `trim` antes do formato: um espaço colado ao e-mail não deve recusar o envio.
  email: z
    .string()
    .trim()
    .max(LIMITES.email.max)
    .pipe(z.email({ pattern: FORMATO_EMAIL })),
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
