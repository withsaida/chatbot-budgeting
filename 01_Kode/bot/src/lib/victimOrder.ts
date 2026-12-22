/** Urutan korban pos Sekunder (K34). Indeks 0 dipotong lebih dulu. */

/**
 * Menyesuaikan urutan dengan pos yang ada sekarang. Pos baru masuk paling depan
 * (bawaan: dari pos paling bawah), pos yang hilang dibuang.
 */
export function syncOrder(ordered: readonly number[], present: readonly number[]): number[] {
  const added = present.filter((id) => !ordered.includes(id)).sort((a, b) => b - a);
  return [...added, ...ordered.filter((id) => present.includes(id))];
}

/** Memajukan satu pos satu langkah supaya dipotong lebih dulu. */
export function moveEarlier(ordered: readonly number[], id: number): number[] {
  const index = ordered.indexOf(id);
  const next = [...ordered];
  if (index > 0) [next[index - 1], next[index]] = [next[index]!, next[index - 1]!];
  return next;
}
