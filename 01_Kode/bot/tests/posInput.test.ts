import { describe, expect, it } from 'vitest';
import { parsePosLine } from '../src/lib/posInput.js';

describe('parsePosLine', () => {
  it('TC-009: tiap hari', () => {
    expect(parsePosLine('makan 20rb/hari pokok')).toEqual({
      ok: true,
      draft: { name: 'makan', amount: 20_000, unit: 'harian', times: 1, category: 'pokok' },
    });
  });

  it('TC-010: per kali', () => {
    expect(parsePosLine('gym 50rb x4 sekunder')).toEqual({
      ok: true,
      draft: { name: 'gym', amount: 50_000, unit: 'per_kali', times: 4, category: 'sekunder' },
    });
  });

  it('TC-011: kategori dan satuan yang tidak disebut dibiarkan kosong', () => {
    expect(parsePosLine('kos 900rb')).toEqual({
      ok: true,
      draft: { name: 'kos', amount: 900_000, times: 1 },
    });
  });

  it('menerima nama panjang, "Rp", akhiran berjarak, dan "/hari" terpisah', () => {
    expect(parsePosLine('Uang  Makan Rp 20 rb /hari Pokok')).toMatchObject({
      draft: { name: 'Uang Makan', amount: 20_000, unit: 'harian', category: 'pokok' },
    });
  });

  it.each([
    ['makan', 'format'],
    ['20rb', 'tanpa_nama'],
    ['makan 0', 'nol'],
    ['gym 50rb x0', 'kali'],
    ['gym 50rb/hari x4', 'format'],
    [`${'a'.repeat(61)} 10rb`, 'nama_panjang'],
  ])('menolak "%s" (%s)', (line, reason) => {
    expect(parsePosLine(line)).toEqual({ ok: false, reason });
  });
});
