import { describe, expect, it } from 'vitest';
import {
  activeDays,
  categoryTotals,
  largestRemainder,
  posTotal,
  totalAllocation,
  unallocated,
  validateLock,
  type Pos,
} from '../src/lib/plan.js';

const daily = (name: string, category: Pos['category'], amount: number): Pos => ({
  name,
  category,
  unit: 'harian',
  amount,
});
const perUse = (name: string, category: Pos['category'], amount: number, times: number): Pos => ({
  name,
  category,
  unit: 'per_kali',
  amount,
  times,
});
const once = (name: string, category: Pos['category'], amount: number) =>
  perUse(name, category, amount, 1);

describe('hari aktif', () => {
  it.each([
    ['TC-014', '2026-12-01', 31],
    ['TC-015', '2026-12-17', 15],
    ['TC-016', '2027-02-01', 28],
    ['hari terakhir', '2026-12-31', 1],
    ['kabisat', '2028-02-01', 29],
  ])('%s: mulai %s', (_id, start, days) => {
    expect(activeDays(start)).toBe(days);
  });
});

describe('total pos', () => {
  it('TC-017: tiap hari = nominal x hari aktif', () => {
    const makan = daily('Makan', 'pokok', 20_000);
    expect(posTotal(makan, activeDays('2026-12-01'))).toBe(620_000);
    expect(posTotal(makan, activeDays('2026-12-17'))).toBe(300_000);
  });

  it('TC-018: per kali = nominal x jumlah kali', () => {
    expect(posTotal(perUse('Gym', 'sekunder', 50_000, 4), 31)).toBe(200_000);
  });

  it('total alokasi dan total per kategori mencakup Tabungan', () => {
    const list = [
      daily('Makan', 'pokok', 20_000),
      perUse('Gym', 'sekunder', 50_000, 4),
      once('Nabung', 'tabungan', 500_000),
    ];
    expect(totalAllocation(list, 15)).toBe(1_000_000);
    expect(categoryTotals(list, 15)).toEqual({
      pokok: 300_000,
      sekunder: 200_000,
      tabungan: 500_000,
    });
  });

  it('dana belum dialokasikan = saldo awal + pemasukan - alokasi', () => {
    expect(unallocated({ startingBalance: 2_500_000, income: 200_000, allocated: 1_750_000 })).toBe(
      950_000,
    );
  });
});

describe('validasi kunci', () => {
  it('TC-020: ditolak, kurang 750.000, Sekunder terbesar lebih dulu', () => {
    const list = [
      once('Kos', 'pokok', 1_500_000),
      once('Jajan', 'sekunder', 300_000),
      once('Hiburan', 'sekunder', 700_000),
    ];
    const result = validateLock(1_750_000, list, 31);

    expect(result).toMatchObject({ canLock: false, shortfall: 750_000 });
    expect(result.canLock === false && result.candidates.map((pos) => pos.name)).toEqual([
      'Hiburan',
      'Jajan',
      'Kos',
    ]);
  });

  it('TC-021: kurang dari saldo, boleh kunci dengan sisa 750.000', () => {
    expect(validateLock(2_500_000, [once('Kos', 'pokok', 1_750_000)], 31)).toEqual({
      canLock: true,
      unallocated: 750_000,
    });
  });

  it('TC-022: alokasi pas', () => {
    expect(validateLock(900_000, [once('Kos', 'pokok', 900_000)], 31)).toEqual({
      canLock: true,
      unallocated: 0,
    });
  });
});

describe('persentase sisa terbesar', () => {
  it('TC-019: jumlahnya 100', () => {
    expect(largestRemainder([1_550_000, 510_000, 500_000])).toEqual([61, 20, 19]);
  });

  it('tetap 100 saat terbagi tiga sama besar', () => {
    expect(largestRemainder([1, 1, 1])).toEqual([34, 33, 33]);
  });

  it('semua nol bila tidak ada pengeluaran', () => {
    expect(largestRemainder([0, 0])).toEqual([0, 0]);
  });
});
