# UAT Iterasi 2: Mencatat pengeluaran

Dijalankan oleh Saida di Telegram sungguhan, dengan bot **dev**. Versi 0.1 · 22 Des 2026.

**Syarat sebelum mulai:** PR Iterasi 2 terbuka, CI hijau, bot dev berjalan dari cabang PR (`npm run dev`), dan rencana bulan ini sudah **dikunci** dengan minimal satu pos tiap hari (di skrip ini `makan` Rp 20.000). Kalau akunmu tidak punya pos itu: matikan bot, ganti nama folder `01_Kode/bot/data` menjadi `data-lama`, nyalakan lagi, lalu susun dan kunci rencana baru.

| ID | Skenario | TC | Butir |
| -- | -------- | -- | ----- |
| U2-01 | Catat lewat teks dan batas harian | TC-008, 027, 028 | I2-01 |
| U2-02 | Pos tidak dikenal | TC-029, 030 | I2-02 |
| U2-03 | Nominal tidak valid | TC-005, 006, 007 | I2-03 |
| U2-04 | Catatan hari ini | - | I2-04 |
| U2-05 | Ubah atau hapus catatan hari ini | TC-039 | I2-05 |
| U2-06 | Tanggal lokal | TC-069 | I2-06 |
| U2-07 | Lainnya | TC-031, 032, 033, 034 | I2-07 |

## U2-01 Catat lewat teks dan batas harian
- **When** kamu mengirim `makan 10000`, lalu `10.000 makan`.
- **Then** balasan kedua menyebut total hari ini Rp 20.000 dari batas Rp 20.000 (aman).
- **When** kamu mengirim `makan 5rb`.
- **Then** total Rp 25.000, LEWAT Rp 5.000.

## U2-02 Pos tidak dikenal
- **When** kamu mengirim `es teh 5000`.
- **Then** muncul tombol pos, terakhir **Lainnya (di luar pos)**; pos Tabungan dan Buffer tidak ada.
- **When** kamu memilih satu pos.
- **Then** pesan tombol berubah menjadi balasan "Tercatat".

## U2-03 Nominal tidak valid
- **When** kamu mengirim `makan 0`, `makan -5000`, `makan 9999999999999`, lalu `makan`.
- **Then** keempatnya ditolak dengan alasan yang jelas dan tidak tercatat (cek dengan `/hari`).

## U2-04 Catatan hari ini
- **When** kamu mengirim `/hari`.
- **Then** total per pos, per kategori, dan total hari ini sama dengan jumlah catatanmu.

## U2-05 Ubah atau hapus catatan hari ini
- **When** kamu mengirim `/undo`.
- **Then** catatan hari ini tampil sebagai tombol, terbaru paling atas; belum ada yang terhapus.
- **When** kamu memilih satu catatan, **Hapus**, **Batal**, lalu **Hapus** dan **Ya, hapus**.
- **Then** **Batal** tidak menghapus; **Ya, hapus** menghapus catatan itu dan total berkurang sebesar itu.
- **When** kamu memilih catatan lain, **Ubah nominal**, lalu mengetik angka baru.
- **Then** total di `/hari` mengikuti angka baru.

## U2-06 Tanggal lokal
- **When** kamu mencatat sesuatu lalu mengirim `/hari` di hari yang sama.
- **Then** catatan itu tampil dengan tanggal hari ini. Besoknya `/hari` tidak menampilkannya lagi. (Uji jam 23.30 sudah dicakup tes otomatis.)

## U2-07 Lainnya
- **When** kamu mengirim `sawer streamer 25000` lalu memilih **Lainnya**.
- **Then** tercatat dengan catatan "sawer streamer" dan sisa Buffer berkurang Rp 25.000.
- **When** kamu mengirim `lainnya 25000`.
- **Then** bot meminta catatan; setelah kamu mengetiknya, tercatat.
- **When** pengeluaran Lainnya melebihi Buffer.
- **Then** tetap tercatat, dengan keterangan kurang Rp X.

## Hasil

| ID | Lulus / Gagal | Catatan |
| -- | ------------- | ------- |
| U2-01 | | |
| U2-02 | | |
| U2-03 | | |
| U2-04 | | |
| U2-05 | | |
| U2-06 | | |
| U2-07 | | |

Tanggal UAT: ____ · Dijalankan oleh: Saida · Keputusan: Merge / Perbaiki dulu
