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
  `CREATE TABLE pos (
     id            INTEGER PRIMARY KEY AUTOINCREMENT,
     rencana_id    INTEGER NOT NULL REFERENCES rencana (id) ON DELETE CASCADE,
     nama          TEXT NOT NULL,
     kategori      TEXT NOT NULL CHECK (kategori IN ('pokok', 'sekunder', 'tabungan')),
     satuan        TEXT NOT NULL CHECK (satuan IN ('harian', 'per_kali')),
     nominal       INTEGER NOT NULL CHECK (nominal >= 0),
     jumlah_kali   INTEGER NOT NULL DEFAULT 1 CHECK (jumlah_kali >= 1),
     urutan_korban INTEGER,
     sistem        INTEGER NOT NULL DEFAULT 0
   );
   CREATE UNIQUE INDEX pos_nama_unik ON pos (rencana_id, nama COLLATE NOCASE)`,
  `CREATE TABLE catatan (
     id           INTEGER PRIMARY KEY AUTOINCREMENT,
     pos_id       INTEGER NOT NULL REFERENCES pos (id) ON DELETE CASCADE,
     tanggal      TEXT NOT NULL,
     nominal      INTEGER NOT NULL CHECK (nominal > 0),
     catatan_teks TEXT,
     jenis        TEXT NOT NULL CHECK (jenis IN ('pos', 'lainnya')),
     CHECK (jenis = 'pos' OR length(trim(catatan_teks)) > 0)
   )`,
];
