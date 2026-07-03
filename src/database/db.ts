import * as SQLite from 'expo-sqlite';

export const db = SQLite.openDatabaseSync('ponto.db');

export function initDatabase(): void {
  db.execSync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS configuracao (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      carga_horaria_diaria INTEGER NOT NULL DEFAULT 480,
      duracao_almoco INTEGER NOT NULL DEFAULT 60,
      dias_uteis TEXT NOT NULL DEFAULT '1,2,3,4,5',
      notificacoes_ativas INTEGER NOT NULL DEFAULT 1
    );

    INSERT OR IGNORE INTO configuracao (id) VALUES (1);

    CREATE TABLE IF NOT EXISTS registro_dia (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      data TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'em_andamento',
      criado_em TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS batida (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      registro_dia_id INTEGER NOT NULL,
      tipo TEXT NOT NULL CHECK (
        tipo IN ('inicio_expediente','saida_almoco','retorno_almoco','fim_expediente')
      ),
      horario TEXT NOT NULL,
      origem TEXT NOT NULL DEFAULT 'automatico' CHECK (origem IN ('automatico','manual')),
      motivo TEXT,
      criado_em TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (registro_dia_id) REFERENCES registro_dia(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_batida_registro ON batida(registro_dia_id);
    CREATE INDEX IF NOT EXISTS idx_registro_data ON registro_dia(data);
  `);
}