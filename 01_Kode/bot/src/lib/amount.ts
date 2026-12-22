/** Membaca nominal rupiah dari teks (aturan hitung butir 20). Semua hasil bilangan bulat. */

export const MAX_AMOUNT = 999_999_999_999; // 12 digit

export type AmountError = 'format' | 'nol' | 'negatif' | 'terlalu_besar';

export type AmountResult = { ok: true; value: number } | { ok: false; reason: AmountError };

export type EntryResult =
  | { ok: true; name: string; amount: number }
  | { ok: false; reason: AmountError | 'tanpa_nominal' | 'tanpa_nama' };

const PLAIN = /^(\d+|\d{1,3}(?:\.\d{3})+)$/;
const WITH_SUFFIX = /^(\d+)(?:,(\d{1,3}))?(rb|k|jt)$/;
// Dengan akhiran, titik diikuti 1 atau 2 angka dibaca desimal ("2.5jt"); 3 angka tetap ribuan.
const DOT_DECIMAL = /^(\d+)\.(\d{1,2})(rb|k|jt)$/;
const MULTIPLIERS: Record<string, number> = { rb: 1_000, k: 1_000, jt: 1_000_000 };

/** Membuang "Rp" di depan angka dan menempelkan akhiran: "Rp 25 rb" menjadi "25rb" (K42). */
export function normalize(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/\brp\.?\s*(?=-?\d)/g, '')
    .replace(/(\d)\s+(rb|k|jt)(?=\s|$)/g, '$1$2');
}

export function parseAmount(text: string): AmountResult {
  const input = normalize(text);
  if (input.startsWith('-')) {
    return parseAmount(input.slice(1)).ok
      ? { ok: false, reason: 'negatif' }
      : { ok: false, reason: 'format' };
  }

  let value: number;
  const suffixed = WITH_SUFFIX.exec(input) ?? DOT_DECIMAL.exec(input);
  if (suffixed) {
    const [, whole = '', fraction = '', suffix = ''] = suffixed;
    const multiplier = MULTIPLIERS[suffix]!;
    // Desimal dihitung sebagai bilangan bulat, mis. ",5" jt = 5 x 1.000.000 / 10.
    value = Number(whole) * multiplier + (Number(fraction) * multiplier) / 10 ** fraction.length;
  } else if (PLAIN.test(input)) {
    value = Number(input.replaceAll('.', ''));
  } else {
    return { ok: false, reason: 'format' };
  }

  if (value > MAX_AMOUNT) return { ok: false, reason: 'terlalu_besar' };
  if (value === 0) return { ok: false, reason: 'nol' };
  return { ok: true, value };
}

/** Memisahkan "nama nominal" atau "nominal nama". */
export function parseEntry(text: string): EntryResult {
  const words = normalize(text).split(/\s+/);
  const looksNumeric = (word: string) => /^-?\d/.test(word);
  const index = looksNumeric(words.at(-1)!) ? words.length - 1 : 0;
  if (!looksNumeric(words[index]!)) return { ok: false, reason: 'tanpa_nominal' };

  const amount = parseAmount(words[index]!);
  if (!amount.ok) return amount;

  const name = words.filter((_, i) => i !== index).join(' ');
  if (!name) return { ok: false, reason: 'tanpa_nama' };
  return { ok: true, name, amount: amount.value };
}
