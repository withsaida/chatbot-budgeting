import { describe, expect, it } from 'vitest';
import { formatRupiah } from '../src/lib/rupiah.js';

describe('formatRupiah', () => {
  it('memakai titik sebagai pemisah ribuan', () => {
    expect(formatRupiah(6_500_000)).toBe('Rp 6.500.000');
    expect(formatRupiah(20_000)).toBe('Rp 20.000');
  });

  it('menulis nol dan angka kecil tanpa titik', () => {
    expect(formatRupiah(0)).toBe('Rp 0');
    expect(formatRupiah(999)).toBe('Rp 999');
  });

  it('menulis angka negatif dengan tanda minus di depan', () => {
    expect(formatRupiah(-1_500)).toBe('-Rp 1.500');
  });

  it('menolak angka desimal', () => {
    expect(() => formatRupiah(10.5)).toThrow(RangeError);
  });
});
