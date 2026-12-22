/** Membaca teks satu baris untuk pos, mis. "makan 20rb/hari pokok" (K25, K32). */
import { normalize, parseAmount, type AmountError } from './amount.js';
import type { Category } from './plan.js';

export const MAX_NAME_LENGTH = 60;
export const MAX_TIMES = 999;

export type Unit = 'harian' | 'per_kali';

/** Kategori atau satuan yang tidak disebut dibiarkan kosong lalu ditanyakan lewat tombol. */
export interface PosDraft {
  name: string;
  amount: number;
  times: number;
  unit?: Unit;
  category?: Category;
}

export type PosLineError = AmountError | 'tanpa_nama' | 'nama_panjang' | 'kali';

export type PosLineResult = { ok: true; draft: PosDraft } | { ok: false; reason: PosLineError };

const CATEGORIES: readonly string[] = ['pokok', 'sekunder', 'tabungan'];

export function parsePosLine(line: string): PosLineResult {
  // Nama dipertahankan sesuai ketikan; angka dan kata kunci dibaca tanpa peduli huruf besar.
  const words = line
    .trim()
    .replace(/\brp\.?\s*(?=\d)/gi, '')
    .replace(/(\d)\s+(rb|k|jt)(?=\s|\/|$)/gi, '$1$2')
    .replace(/\s*\/\s*hari\b/gi, '/hari')
    .split(/\s+/);

  let unit: Unit | undefined;
  let category: Category | undefined;
  let times: number | undefined;

  // Keterangan di belakang nominal boleh berurutan bebas.
  while (words.length > 0) {
    const word = words.at(-1)!.toLowerCase();
    const repeat = /^x(\d+)$/.exec(word);
    if (!category && CATEGORIES.includes(word)) category = word as Category;
    else if (times === undefined && repeat) times = Number(repeat[1]);
    else break;
    words.pop();
  }

  let amountWord = normalize(words.pop() ?? '');
  if (amountWord.endsWith('/hari')) {
    amountWord = amountWord.slice(0, -'/hari'.length);
    unit = 'harian';
  }
  if (!/^-?\d/.test(amountWord)) return { ok: false, reason: 'format' };
  const amount = parseAmount(amountWord);
  if (!amount.ok) return amount;

  if (times !== undefined) {
    if (unit) return { ok: false, reason: 'format' };
    if (times < 1 || times > MAX_TIMES) return { ok: false, reason: 'kali' };
    unit = 'per_kali';
  }

  const name = words.join(' ');
  if (!name) return { ok: false, reason: 'tanpa_nama' };
  if (name.length > MAX_NAME_LENGTH) return { ok: false, reason: 'nama_panjang' };

  return {
    ok: true,
    draft: {
      name,
      amount: amount.value,
      times: times ?? 1,
      ...(unit && { unit }),
      ...(category && { category }),
    },
  };
}
