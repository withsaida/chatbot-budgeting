import type { Category, Pos } from '../lib/plan.js';
import type { Unit } from '../lib/posInput.js';
import { syncOrder } from '../lib/victimOrder.js';
import type { Db } from './database.js';

export const BUFFER_NAME = 'Buffer';

export type StoredPos = Pos & {
  id: number;
  /** Pos Buffer: tidak bisa dihapus atau diganti nama (K11). */
  system: boolean;
  victimOrder: number | null;
};

export interface PosFields {
  name: string;
  category: Category;
  unit: Unit;
  amount: number;
  times: number;
}

interface Row extends PosFields {
  id: number;
  system: number;
  victimOrder: number | null;
}

export function createPosStore(db: Db) {
  const select = db.prepare<[number], Row>(
    `SELECT id, nama AS name, kategori AS category, satuan AS unit, nominal AS amount,
            jumlah_kali AS times, urutan_korban AS victimOrder, sistem AS system
     FROM pos WHERE rencana_id = ? ORDER BY sistem, id`,
  );
  const insert = db.prepare(
    `INSERT INTO pos (rencana_id, nama, kategori, satuan, nominal, jumlah_kali, sistem)
     VALUES (@planId, @name, @category, @unit, @amount, @times, @system)`,
  );
  const update = db.prepare(
    `UPDATE pos SET nama = @name, kategori = @category, satuan = @unit, nominal = @amount,
                    jumlah_kali = @times
     WHERE id = @id AND rencana_id = @planId`,
  );
  const remove = db.prepare('DELETE FROM pos WHERE id = ? AND rencana_id = ? AND sistem = 0');
  const setOrder = db.prepare('UPDATE pos SET urutan_korban = ? WHERE id = ? AND rencana_id = ?');

  const list = (planId: number): StoredPos[] =>
    select.all(planId).map(({ times, unit, system, ...rest }) => ({
      ...rest,
      system: system === 1,
      ...(unit === 'harian' ? { unit } : { unit, times }),
    }));

  /** Pos Sekunder selain Buffer, urut dari yang dipotong lebih dulu. */
  const victims = (planId: number): StoredPos[] =>
    list(planId)
      .filter((pos) => pos.category === 'sekunder' && !pos.system)
      .sort((a, b) => (a.victimOrder ?? 0) - (b.victimOrder ?? 0));

  function saveOrder(planId: number, ids: readonly number[]): void {
    db.transaction(() => {
      db.prepare('UPDATE pos SET urutan_korban = NULL WHERE rencana_id = ?').run(planId);
      ids.forEach((id, index) => setOrder.run(index + 1, id, planId));
    })();
  }

  function refreshOrder(planId: number): void {
    const current = victims(planId);
    const ordered = current.filter((pos) => pos.victimOrder !== null).map((pos) => pos.id);
    saveOrder(
      planId,
      syncOrder(
        ordered,
        current.map((pos) => pos.id),
      ),
    );
  }

  return {
    list,
    victims,
    saveOrder,
    find(planId: number, id: number): StoredPos | undefined {
      return list(planId).find((pos) => pos.id === id);
    },
    /** Nama dianggap sama tanpa peduli huruf besar atau kecil. */
    nameTaken(planId: number, name: string, exceptId?: number): boolean {
      const wanted = name.toLocaleLowerCase('id');
      return list(planId).some(
        (pos) => pos.id !== exceptId && pos.name.toLocaleLowerCase('id') === wanted,
      );
    },
    ensureBuffer(planId: number): void {
      if (list(planId).some((pos) => pos.system)) return;
      insert.run({
        planId,
        name: BUFFER_NAME,
        category: 'sekunder',
        unit: 'per_kali',
        amount: 0,
        times: 1,
        system: 1,
      });
    },
    add(planId: number, fields: PosFields): void {
      insert.run({ ...fields, planId, system: 0 });
      refreshOrder(planId);
    },
    /** Buffer hanya boleh berubah nominalnya. */
    update(planId: number, id: number, patch: Partial<PosFields>): void {
      const pos = list(planId).find((item) => item.id === id);
      if (!pos) return;
      const current: PosFields = {
        name: pos.name,
        category: pos.category,
        unit: pos.unit,
        amount: pos.amount,
        times: pos.unit === 'per_kali' ? pos.times : 1,
      };
      const next = pos.system
        ? { ...current, amount: patch.amount ?? current.amount }
        : { ...current, ...patch };
      update.run({ ...next, id, planId });
      refreshOrder(planId);
    },
    remove(planId: number, id: number): void {
      remove.run(id, planId);
      refreshOrder(planId);
    },
  };
}
