import { buscarBatidasDoDia } from '../database/repositories/batidaRepository';
import { buscarConfiguracao } from '../database/repositories/configuracaoRepository';
import { listarRegistrosPorPeriodo } from '../database/repositories/registroDiaRepository';
import { horarioParaMinutos } from '../utils/tempo';
import { TipoBatida } from '../types/database';

export interface TotaisPeriodo {
  minutosExtras: number;
  minutosFaltas: number;
  minutosTrabalhados: number;
}

/**
 * LIMITAÇÃO CONHECIDA: esta função assume que um dia com batidas faltando
 * é sempre o dia de HOJE (em andamento). Se um dia PASSADO ficar incompleto
 * (ex: esqueceu de bater o fim_expediente há uma semana), o cálculo usará
 * a hora atual como se fosse o fim daquele dia antigo, gerando um número
 * inflado e incorreto. Trate isso na V2 comparando registro.data com hoje
 * antes de usar minutosAgora como fallback.
 */
export function calcularMinutosTrabalhadosNoDia(registroDiaId: number): number {
  const batidas = buscarBatidasDoDia(registroDiaId);

  const porTipo = new Map<TipoBatida, number>();
  for (const batida of batidas) {
    porTipo.set(batida.tipo, horarioParaMinutos(batida.horario));
  }

  const inicio = porTipo.get('inicio_expediente');
  const saidaAlmoco = porTipo.get('saida_almoco');
  const retornoAlmoco = porTipo.get('retorno_almoco');
  const fim = porTipo.get('fim_expediente');

  if (inicio === undefined) {
    return 0;
  }

  const agora = new Date();
  const minutosAgora = agora.getHours() * 60 + agora.getMinutes();

  let minutosTrabalhados = 0;

  if (saidaAlmoco !== undefined) {
    // Turno da manhã sempre fechado: início → saída para almoço
    minutosTrabalhados += saidaAlmoco - inicio;

    if (retornoAlmoco !== undefined) {
      // Turno da tarde: se já bateu "fim", usa esse horário;
      // se ainda não bateu, usa o horário atual (dia em andamento)
      const fimTurnoTarde = fim ?? minutosAgora;
      minutosTrabalhados += fimTurnoTarde - retornoAlmoco;
    }
    // Se retornoAlmoco ainda não existe, o funcionário está no almoço:
    // não soma nada além do turno da manhã já fechado acima
  } else {
    // Ainda não saiu para o almoço: conta desde o início até agora
    minutosTrabalhados = minutosAgora - inicio;
  }

  return Math.max(0, Math.round(minutosTrabalhados));
}

/**
 * Retorna o saldo do dia em minutos.
 * Positivo = hora extra. Negativo = falta/saída antecipada.
 */
export function calcularSaldoDoDia(registroDiaId: number): number {
  const trabalhados = calcularMinutosTrabalhadosNoDia(registroDiaId);
  const config = buscarConfiguracao();
  return trabalhados - config.carga_horaria_diaria;
}

/**
 * Soma extras, faltas e total trabalhado dentro de um período.
 * Considera apenas os dias que já têm registro_dia criado —
 * dias sem nenhum registro (nunca aberto o app) não entram na conta.
 */
export function calcularTotaisPeriodo(
  dataInicio: string,
  dataFim: string
): TotaisPeriodo {
  const registros = listarRegistrosPorPeriodo(dataInicio, dataFim);
  const config = buscarConfiguracao();

  let minutosExtras = 0;
  let minutosFaltas = 0;
  let minutosTrabalhados = 0;

  for (const registro of registros) {
    if (registro.status === 'folga') {
      continue;
    }

    const trabalhadosNoDia = calcularMinutosTrabalhadosNoDia(registro.id);
    minutosTrabalhados += trabalhadosNoDia;

    const saldo = trabalhadosNoDia - config.carga_horaria_diaria;
    if (saldo > 0) {
      minutosExtras += saldo;
    } else if (saldo < 0) {
      minutosFaltas += Math.abs(saldo);
    }
  }

  return { minutosExtras, minutosFaltas, minutosTrabalhados };
}

/**
 * Saldo líquido acumulado desde o primeiro registro até hoje.
 * Positivo = banco de horas a favor. Negativo = horas devidas.
 */
export function calcularSaldoBancoHoras(): number {
  const hoje = new Date().toISOString().slice(0, 10);
  const dataMuitoAntiga = '2000-01-01'; // cobre qualquer historico real do usuario

  const totais = calcularTotaisPeriodo(dataMuitoAntiga, hoje);
  return totais.minutosExtras - totais.minutosFaltas;
}

const SEQUENCIA_BATIDAS: TipoBatida[] = [
  'inicio_expediente',
  'saida_almoco',
  'retorno_almoco',
  'fim_expediente',
];

/**
 * Sugere qual é a próxima batida esperada dentro do registro_dia informado.
 * Não olha o dia anterior — cada dia começa sua própria sequência do zero.
 */
export function sugerirProximaBatida(registroDiaId: number): TipoBatida {
  const batidasHoje = buscarBatidasDoDia(registroDiaId);
  const tiposJaBatidos = new Set(batidasHoje.map((b) => b.tipo));

  const proxima = SEQUENCIA_BATIDAS.find((tipo) => !tiposJaBatidos.has(tipo));

  // Se as 4 já foram batidas, sugere a última como fallback
  // (a tela deveria, nesse caso, oferecer edição em vez de novo registro)
  return proxima ?? 'fim_expediente';
}