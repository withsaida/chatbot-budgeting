import { describe, expect, it } from 'vitest';
import { parseAmount, parseEntry } from '../src/lib/amount.js';

const ok = (value: number) => ({ ok: true, value });
const fail = (reason: string) => ({ ok: false, reason });

describe('parseAmount', () => {
  it.each([
    ['TC-001', '25000', 25_000],
    ['TC-002', '25.000', 25_000],
    ['TC-003', '25rb', 25_000],
    ['TC-003', '25k', 25_000],
    ['TC-004', '1jt', 1_000_000],
    ['TC-004', '2,5jt', 2_500_000],
    ['TC-004', '25,5rb', 25_500],
    ['I1-03', '2.500.000', 2_500_000],
    ['huruf besar', '25RB', 25_000],
    ['12 digit', '999999999999', 999_999_999_999],
    ['K42', '2.5jt', 2_500_000],
    ['K42', '1.25jt', 1_250_000],
    ['K42', '25 rb', 25_000],
    ['K42', '2,5 jt', 2_500_000],
    ['K42', 'Rp 25000', 25_000],
    ['K42', 'rp25.000', 25_000],
    ['K42', 'Rp. 25 rb', 25_000],
  ])('%s: %s', (_id, input, expected) => {
    expect(parseAmount(input)).toEqual(ok(expected));
  });

  it.each([
    ['0', 'nol'],
    ['0rb', 'nol'],
    ['-5000', 'negatif'],
    ['9999999999999', 'terlalu_besar'],
    ['1000000jt', 'terlalu_besar'],
    ['', 'format'],
    ['abc', 'format'],
    ['25.00', 'format'],
    ['2.500jt', 'format'],
    ['Rp', 'format'],
    ['Rp -5000', 'negatif'],
    ['2,5', 'format'],
    ['1,2345rb', 'format'],
  ])('menolak "%s" (%s)', (input, reason) => {
    expect(parseAmount(input)).toEqual(fail(reason));
  });
});

describe('parseEntry', () => {
  it('TC-008: urutan nama dan angka bebas', () => {
    const expected = { ok: true, name: 'makan', amount: 25_000 };
    expect(parseEntry('makan 25000')).toEqual(expected);
    expect(parseEntry('25.000 makan')).toEqual(expected);
  });

  it.each(['makan 25 rb', 'makan Rp 25000', 'Rp25.000 makan'])('K42: membaca "%s"', (input) => {
    expect(parseEntry(input)).toEqual({ ok: true, name: 'makan', amount: 25_000 });
  });

  it('menerima nama lebih dari satu kata', () => {
    expect(parseEntry('sawer streamer 25rb')).toEqual({
      ok: true,
      name: 'sawer streamer',
      amount: 25_000,
    });
  });

  it.each([
    ['TC-005', 'makan 0', 'nol'],
    ['TC-005', 'makan -5000', 'negatif'],
    ['TC-006', 'makan 9999999999999', 'terlalu_besar'],
    ['TC-007', 'makan', 'tanpa_nominal'],
    ['tanpa nama', '25000', 'tanpa_nama'],
  ])('%s: menolak "%s"', (_id, input, reason) => {
    expect(parseEntry(input)).toEqual(fail(reason));
  });
});
