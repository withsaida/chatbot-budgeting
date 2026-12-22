/**
 * Migrasi berurutan. Nomor versi = posisi di daftar (mulai 1).
 * Yang sudah pernah dirilis jangan diubah; tambahkan entri baru di akhir.
 */
export const migrations: readonly string[] = [
  `CREATE TABLE pengguna (
     chat_id    INTEGER PRIMARY KEY,
     zona_waktu TEXT NOT NULL DEFAULT 'WIB' CHECK (zona_waktu IN ('WIB', 'WITA', 'WIT')),
     dibuat     TEXT NOT NULL
   )`,
];
