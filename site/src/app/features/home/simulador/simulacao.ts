// Conta do simulador do site antigo (`original/index.html:995-1025`), sem mudar fórmula nem texto.
// É uma função pura: o componente só liga os controles a signals e mostra o resultado (RF6.2).

export type Organizacao = 'baixa' | 'media' | 'boa';

export interface EntradaSimulacao {
  frota: number;
  viagens: number;
  custo: number;
  horas: number;
  org: Organizacao;
}

export interface ResultadoSimulacao {
  ecoMin: number;
  ecoMax: number;
  ecoMinAno: number;
  ecoMaxAno: number;
  horasRecuperadas: number;
  reducaoErros: number;
  orgHoje: number;
  orgTd: number;
}

// Valores iniciais dos controles (`original/index.html:702-723`).
export const ENTRADA_PADRAO: EntradaSimulacao = {
  frota: 12,
  viagens: 180,
  custo: 80000,
  horas: 15,
  org: 'media',
};

export const ROTULO_ORGANIZACAO: Record<Organizacao, string> = {
  baixa: 'Baixa',
  media: 'Média',
  boa: 'Boa',
};

// Tabela `cfg` de `original/index.html:999-1003`.
const CONFIG: Record<
  Organizacao,
  { pmin: number; pmax: number; herr: number; hcut: number; now: number; td: number }
> = {
  baixa: { pmin: 7, pmax: 14, herr: 45, hcut: 0.5, now: 30, td: 92 },
  media: { pmin: 5, pmax: 9, herr: 35, hcut: 0.4, now: 55, td: 94 },
  boa: { pmin: 3, pmax: 6, herr: 25, hcut: 0.3, now: 75, td: 96 },
};

export function calcularSimulacao(e: EntradaSimulacao): ResultadoSimulacao {
  const c = CONFIG[e.org];
  // Operações maiores e mais movimentadas têm mais a recuperar: de 0 a 3,5 pontos percentuais.
  const bump = (Math.min(e.frota, 120) / 120) * 1.5 + (Math.min(e.viagens, 3000) / 3000) * 2;
  const pmin = c.pmin + bump * 0.45;
  const pmax = c.pmax + bump;
  const ecoMin = (e.custo * pmin) / 100;
  const ecoMax = (e.custo * pmax) / 100;
  // Horas de gestão e papelada recuperadas: crescem com a frota, as viagens e as horas atuais.
  const horasRecuperadas = Math.round(
    e.horas * 4 * c.hcut * (1 + Math.min(e.frota, 120) / 300) + e.viagens * 0.02,
  );
  return {
    ecoMin,
    ecoMax,
    ecoMinAno: ecoMin * 12,
    ecoMaxAno: ecoMax * 12,
    horasRecuperadas,
    reducaoErros: c.herr,
    orgHoje: c.now,
    orgTd: c.td,
  };
}

export function brl(valor: number): string {
  return 'R$ ' + Math.round(valor).toLocaleString('pt-BR');
}

export function numero(valor: number): string {
  return valor.toLocaleString('pt-BR');
}

// Texto de `original/index.html:1020-1025`.
export function mensagemWhatsapp(e: EntradaSimulacao, r: ResultadoSimulacao): string {
  return (
    'Olá! Fiz a simulação no site da TD Soluções Logísticas.\n\n' +
    `• Frota: ${e.frota} veículos\n` +
    `• Viagens/mês: ${numero(e.viagens)}\n` +
    `• Custo operacional: ${brl(e.custo)}/mês\n` +
    `• Organização hoje: ${ROTULO_ORGANIZACAO[e.org]}\n\n` +
    `A projeção apontou economia de ${brl(r.ecoMin)} a ${brl(r.ecoMax)} por mês. ` +
    'Quero entender como alcançar isso na prática.'
  );
}
