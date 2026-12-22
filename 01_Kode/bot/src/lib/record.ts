/** Hitungan catatan pengeluaran (aturan hitung butir 10, 15, 22). Fungsi murni. */

/** Pos tiap hari dinilai lewat hanya bila totalnya lebih dari batas. */
export function dayStatus(total: number, limit: number): { over: boolean; excess: number } {
  const excess = Math.max(0, total - limit);
  return { over: excess > 0, excess };
}

/** Buffer tidak pernah menolak catatan; yang tidak tertutup jadi kekurangan (K35). */
export function bufferState(amount: number, spent: number) {
  return { remaining: Math.max(0, amount - spent), shortfall: Math.max(0, spent - amount) };
}
