/** Hitungan rencana bulanan (aturan hitung butir 2 sampai 6 dan 16). Fungsi murni. */

export type Category = 'pokok' | 'sekunder' | 'tabungan';

export type Pos = { name: string; category: Category; amount: number } & (
  { unit: 'harian' } | { unit: 'per_kali'; times: number }
);

export type LockCheck =
  { canLock: true; unallocated: number } | { canLock: false; shortfall: number; candidates: Pos[] };

/** Jumlah hari dari tanggal mulai (YYYY-MM-DD) sampai akhir bulan, termasuk hari itu. */
export function activeDays(startDate: string): number {
  const [year, month, day] = startDate.split('-').map(Number) as [number, number, number];
  // Hari ke-0 bulan berikutnya = hari terakhir bulan ini.
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return lastDay - day + 1;
}

export function posTotal(pos: Pos, days: number): number {
  return pos.amount * (pos.unit === 'harian' ? days : pos.times);
}

export function totalAllocation(list: readonly Pos[], days: number): number {
  return list.reduce((sum, pos) => sum + posTotal(pos, days), 0);
}

export function categoryTotals(list: readonly Pos[], days: number): Record<Category, number> {
  const totals: Record<Category, number> = { pokok: 0, sekunder: 0, tabungan: 0 };
  for (const pos of list) totals[pos.category] += posTotal(pos, days);
  return totals;
}

export function unallocated(input: {
  startingBalance: number;
  income: number;
  allocated: number;
}): number {
  return input.startingBalance + input.income - input.allocated;
}

export function validateLock(
  startingBalance: number,
  list: readonly Pos[],
  days: number,
): LockCheck {
  const rest = unallocated({
    startingBalance,
    income: 0,
    allocated: totalAllocation(list, days),
  });
  if (rest >= 0) return { canLock: true, unallocated: rest };

  // Sekunder lebih dulu (paling lentur), lalu dari total terbesar.
  const rank = (pos: Pos) => (pos.category === 'sekunder' ? 0 : 1);
  const candidates = [...list].sort(
    (a, b) => rank(a) - rank(b) || posTotal(b, days) - posTotal(a, days),
  );
  return { canLock: false, shortfall: -rest, candidates };
}

/** Persentase bulat yang jumlahnya selalu 100 (pembagian "sisa terbesar"). */
export function largestRemainder(values: readonly number[]): number[] {
  const total = values.reduce((sum, value) => sum + value, 0);
  if (total === 0) return values.map(() => 0);

  const percents = values.map((value) => Math.floor((value * 100) / total));
  const missing = 100 - percents.reduce((sum, percent) => sum + percent, 0);
  values
    .map((value, index) => ({ index, remainder: (value * 100) % total }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index)
    .slice(0, missing)
    .forEach(({ index }) => (percents[index]! += 1));
  return percents;
}
