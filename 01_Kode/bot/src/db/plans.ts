import type { Db } from './database.js';

export interface Plan {
  id: number;
  /** YYYY-MM */
  month: string;
  startingBalance: number;
  /** YYYY-MM-DD, tanggal di zona waktu pengguna. */
  startDate: string;
  status: 'draf' | 'terkunci';
}

export function createPlanStore(db: Db) {
  // Satu rencana per pengguna per bulan. Rencana terkunci tidak disentuh (K13).
  const upsert = db.prepare(
    `INSERT INTO rencana (chat_id, bulan, saldo_awal, tanggal_mulai) VALUES (?, ?, ?, ?)
     ON CONFLICT (chat_id, bulan) DO UPDATE
       SET saldo_awal = excluded.saldo_awal, tanggal_mulai = excluded.tanggal_mulai
       WHERE status = 'draf'`,
  );
  const select = db.prepare<[number, string], Plan>(
    `SELECT id, bulan AS month, saldo_awal AS startingBalance, tanggal_mulai AS startDate, status
     FROM rencana WHERE chat_id = ? AND bulan = ?`,
  );

  const lock = db.prepare("UPDATE rencana SET status = 'terkunci' WHERE id = ?");

  return {
    lock(planId: number): void {
      lock.run(planId);
    },
    /** Mengembalikan false bila rencana bulan itu sudah terkunci. */
    saveDraft(chatId: number, startDate: string, startingBalance: number): boolean {
      const result = upsert.run(chatId, startDate.slice(0, 7), startingBalance, startDate);
      return result.changes > 0;
    },
    findPlan(chatId: number, month: string): Plan | undefined {
      return select.get(chatId, month);
    },
  };
}
