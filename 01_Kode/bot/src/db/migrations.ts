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
  `CREATE TABLE rencana (
     id            INTEGER PRIMARY KEY,
     chat_id       INTEGER NOT NULL REFERENCES pengguna (chat_id) ON DELETE CASCADE,
     bulan         TEXT NOT NULL,
     saldo_awal    INTEGER NOT NULL CHECK (saldo_awal > 0),
     tanggal_mulai TEXT NOT NULL,
     status        TEXT NOT NULL DEFAULT 'draf' CHECK (status IN ('draf', 'terkunci')),
     UNIQUE (chat_id, bulan)
   )`,
];
