import { db } from '../db';
import { Batida, TipoBatida, OrigemBatida } from '../../types/database';

export function registrarBatida(
  registroDiaId: number,
  tipo: TipoBatida,
  horario: string,
  origem: OrigemBatida,
  motivo?: string
): void {
  db.runSync(
    `INSERT INTO batida (registro_dia_id, tipo, horario, origem, motivo)
     VALUES (?, ?, ?, ?, ?)`,
    [registroDiaId, tipo, horario, origem, motivo ?? null]
  );
}

export function buscarBatidasDoDia(registroDiaId: number): Batida[] {
  return db.getAllSync<Batida>(
    `SELECT * FROM batida
     WHERE registro_dia_id = ?
     ORDER BY horario ASC`,
    [registroDiaId]
  );
}

export function buscarUltimaBatida(): Batida | null {
  const resultado = db.getFirstSync<Batida>(
    `SELECT * FROM batida
     ORDER BY criado_em DESC
     LIMIT 1`
  );
  return resultado ?? null;
}

export function excluirBatida(id: number): void {
  db.runSync(`DELETE FROM batida WHERE id = ?`, [id]);
}