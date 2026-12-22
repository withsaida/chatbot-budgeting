# Chatbot Budgeting

Bot Telegram untuk mencatat pengeluaran harian terhadap rencana uang bulanan. Pengguna memasukkan saldo awal dan pos pengeluaran (Pokok, Sekunder, Tabungan), mencatat pengeluaran lewat satu pesan, lalu menerima rekap harian dan mingguan berbentuk struk belanja yang bisa diunduh.

Terinspirasi proyek [Monthly Budgeting](https://withsaida.github.io/monthly-budgeting/).

## Status

Iterasi 1 (menyusun rencana bulan) selesai; Iterasi 2 (mencatat pengeluaran) menunggu UAT. Yang sudah jalan: `/start` membuat pengguna, `/zona` memilih WIB, WITA, atau WIT, `/setup` menyimpan saldo awal, pos ditambah lewat satu baris teks dan diubah lewat tombol, `/pos` menampilkan ringkasan, rencana bisa dikunci, urutan korban bisa diatur, dan bot hanya melayani chat pribadi. Pengeluaran dicatat lewat chat (misalnya `makan 25000`), dengan `/hari`, `/undo` (pilih catatan hari ini untuk diubah atau dihapus), dan "Lainnya". Struk dan rekap otomatis belum ada. Lihat `00_Admin/ROADMAP.md` untuk progres.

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
| `01_Kode` | Kode bot di `bot/` (halaman struk di `web/` menyusul) |
| `02_Desain` | Spesifikasi struk dan gambar acuan |
| `99_Arsip` | Berkas yang sudah tidak dipakai |

## Menjalankan di komputer sendiri

Butuh Node.js 22 atau lebih baru dan bot dev dari BotFather.

```
cd 01_Kode/bot
npm install
Copy-Item .env.example .env    # PowerShell (Mac/Linux: cp .env.example .env)
```

Buka `.env` dengan editor teks, lalu isi `BOT_TOKEN=` dengan token bot dev (jangan dibagikan). Setelah itu:

| Perintah | Fungsi |
| -------- | ------ |
| `npm run dev` | Jalankan bot (long polling), mulai ulang otomatis saat kode berubah |
| `npm run lint` | Periksa gaya kode |
| `npm run typecheck` | Periksa tipe TypeScript |
| `npm test` | Jalankan tes |
| `npm run build` lalu `npm start` | Bangun dan jalankan versi produksi |

Kirim `/start` ke bot dev di Telegram; bot membalas dengan teks pengembangan. Data disimpan di `01_Kode/bot/data/bot.db` (tidak ikut repo; lokasinya bisa diganti lewat `DATABASE_PATH`).

## Keamanan

Token bot disimpan di berkas `.env` yang tidak ikut repo. Jangan pernah menaruh token atau data pengguna di repo.
