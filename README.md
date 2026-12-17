# Chatbot Budgeting

Bot Telegram untuk mencatat pengeluaran harian terhadap rencana uang bulanan. Pengguna memasukkan saldo awal dan pos pengeluaran (Pokok, Sekunder, Tabungan), mencatat pengeluaran lewat satu pesan, lalu menerima rekap harian dan mingguan berbentuk struk belanja yang bisa diunduh.

Terinspirasi proyek [Monthly Budgeting](https://withsaida.github.io/monthly-budgeting/).

## Status

Tahap perencanaan (Iterasi 0). Dokumen sudah disusun, kode belum dimulai. Lihat `00_Admin/ROADMAP.md` untuk progres.

## Rencana fitur

- Saldo awal dan pos dalam tiga kategori, satuan tiap hari atau per kali (jatah).
- Validasi alokasi terhadap saldo awal sebelum dikunci.
- Mencatat pengeluaran dengan satu pesan, misalnya `makan 25000`.
- Rekap harian jam 23.00 dengan catatan "di atas batas" atau "di batas aman".
- Rekap mingguan tiap Minggu malam: hemat atau lewat, jatah, Buffer, saldo tersisa.
- Pemasukan di tengah bulan dan ubah pos setelah dikunci.
- Semua laporan berbentuk struk PNG.
- Banyak pengguna, zona waktu per pengguna, data dihapus dengan jendela 3 bulan.

## Isi folder

| Folder | Isi |
| ------ | --- |
| `00_Admin` | PRD, roadmap, catatan keputusan, bank ide |
| `01_Kode` | Kode bot (belum dimulai) |
| `02_Desain` | Spesifikasi struk dan gambar acuan |
| `99_Arsip` | Berkas yang sudah tidak dipakai |

## Keamanan

Token bot disimpan di berkas `.env` yang tidak ikut repo. Jangan pernah menaruh token atau data pengguna di repo.
