import { db } from '../db';
import { Configuracao } from '../../types/database';

export function buscarConfiguracao(): Configuracao {
  const config = db.getFirstSync<Configuracao>(
    `SELECT * FROM configuracao WHERE id = 1`
  );

  if (!config) {
    throw new Error(
      'Configuracao nao encontrada. initDatabase() deve rodar antes de qualquer acesso ao banco.'
    );
  }

  return config;
}

export function atualizarConfiguracao(
  campos: Partial<Omit<Configuracao, 'id'>>
): void {
  const chaves = Object.keys(campos);
  if (chaves.length === 0) return;

  const setClause = chaves.map((chave) => `${chave} = ?`).join(', ');
  const valores = chaves.map((chave) => (campos as Record<string, unknown>)[chave]);

  db.runSync(
    `UPDATE configuracao SET ${setClause} WHERE id = 1`,
    valores as (string | number)[]
  );
}