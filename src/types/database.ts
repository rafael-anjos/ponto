export type TipoBatida =
  | 'inicio_expediente'
  | 'saida_almoco'
  | 'retorno_almoco'
  | 'fim_expediente';

export type OrigemBatida = 'automatico' | 'manual';

export type StatusDia = 'em_andamento' | 'completo' | 'falta' | 'folga';

export interface Batida {
  id: number;
  registro_dia_id: number;
  tipo: TipoBatida;
  horario: string;
  origem: OrigemBatida;
  motivo: string | null;
  criado_em: string;
}

export interface RegistroDia {
  id: number;
  data: string;
  status: StatusDia;
  criado_em: string;
}

export interface Configuracao {
  id: number;
  carga_horaria_diaria: number;
  duracao_almoco: number;
  dias_uteis: string;
  notificacoes_ativas: number;
}