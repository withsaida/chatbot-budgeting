import type { Db } from './database.js';

export interface ExpenseRecord {
  id: number;
  posId: number;
  /** YYYY-MM-DD di zona waktu pengguna. */
  date: string;
  amount: number;
  note: string | null;
  kind: 'pos' | 'lainnya';
}

const COLUMNS = `catatan.id, pos_id AS posId, tanggal AS date, catatan.nominal AS amount,
  catatan_teks AS note, jenis AS kind`;
const OF_PLAN = `FROM catatan JOIN pos ON pos.id = catatan.pos_id WHERE pos.rencana_id = ?`;

export function createRecordStore(db: Db) {
  const insert = db.prepare(
    `INSERT INTO catatan (pos_id, tanggal, nominal, catatan_teks, jenis)
     VALUES (@posId, @date, @amount, @note, @kind)`,
  );
  const byDate = db.prepare<[number, string], ExpenseRecord>(
    `SELECT ${COLUMNS} ${OF_PLAN} AND tanggal = ? ORDER BY catatan.id`,
  );
  const latest = db.prepare<[number], ExpenseRecord>(
    `SELECT ${COLUMNS} ${OF_PLAN} ORDER BY catatan.id DESC LIMIT 1`,
  );
  const other = db.prepare<[number], number>(
    `SELECT COALESCE(SUM(catatan.nominal), 0) ${OF_PLAN} AND jenis = 'lainnya'`,
  );
  const remove = db.prepare('DELETE FROM catatan WHERE id = ?');

  return {
    add(record: Omit<ExpenseRecord, 'id'>): void {
      insert.run(record);
    },
    listByDate(planId: number, date: string): ExpenseRecord[] {
      return byDate.all(planId, date);
    },
    latest(planId: number): ExpenseRecord | undefined {
      return latest.get(planId);
    },
    /** Total pengeluaran Lainnya dalam rencana ini. */
    otherTotal(planId: number): number {
      return other.pluck().get(planId)!;
    },
    remove(id: number): void {
      remove.run(id);
    },
  };
}
