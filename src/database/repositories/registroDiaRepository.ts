import { db } from '../db';
import { RegistroDia, StatusDia } from '../../types/database';

export function buscarOuCriarRegistroDia(data: string): RegistroDia {
  const existente = db.getFirstSync<RegistroDia>(
    `SELECT * FROM registro_dia WHERE data = ?`,
    [data]
  );

  if (existente) {
    return existente;
  }

  const resultado = db.runSync(
    `INSERT INTO registro_dia (data, status) VALUES (?, 'em_andamento')`,
    [data]
  );

  return {
    id: resultado.lastInsertRowId,
    data,
    status: 'em_andamento',
    criado_em: new Date().toISOString(),
  };
}

export function listarRegistrosPorPeriodo(
  dataInicio: string,
  dataFim: string
): RegistroDia[] {
  return db.getAllSync<RegistroDia>(
    `SELECT * FROM registro_dia
     WHERE data BETWEEN ? AND ?
     ORDER BY data ASC`,
    [dataInicio, dataFim]
  );
}

export function atualizarStatus(registroDiaId: number, status: StatusDia): void {
  db.runSync(
    `UPDATE registro_dia SET status = ? WHERE id = ?`,
    [status, registroDiaId]
  );
}