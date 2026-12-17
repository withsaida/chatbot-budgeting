# Spesifikasi struk — Chatbot Budgeting

Versi 0.3 · 17 Des 2026 (menyesuaikan K20 sampai K27 dan PRD v0.3)

Catatan K37: struk digambar oleh **halaman web** (bukan oleh bot) dari data yang diambil dengan kode berkedaluwarsa, lalu bisa diunduh sebagai PNG. Aturan tampilan di bawah tetap berlaku; yang berubah hanya siapa yang menggambar. Bot juga mengirim ringkasan teks singkat di chat.

Acuan tampilan: `referensi/struk-web.png` (hasil unduhan PNG dari Monthly Budgeting). Struk bot adalah versi teks-monospace dari struk web, digambar sebagai PNG. Angka di semua contoh hanyalah ilustrasi; hitungannya dicek dengan kode saat dokumen ini dibuat. Contoh bergaya mock interaktif: lihat `mockup/` setelah disalin.

## Empat jenis struk (K26)

| Jenis | Judul | Subjudul | Kapan dikirim | Nama berkas |
| ----- | ----- | -------- | ------------- | ----------- |
| Rencana | RENCANA BULAN INI | Nama bulan dan tahun | Setelah kunci, `/struk` | `YYYY-MM-DD_rencana.png` |
| Harian | REKAP HARIAN | Hari dan tanggal | 23.00, `/hari` | `YYYY-MM-DD_harian.png` |
| Mingguan | REKAP MINGGUAN | Rentang Senin sampai Minggu | Minggu 23.00, `/minggu` | `YYYY-MM-DD_mingguan.png` |
| Bulanan | REKAP BULANAN | Nama bulan dan tahun | Malam hari terakhir bulan, `/bulan` | `YYYY-MM-DD_bulanan.png` |

Tiap jenis punya label kecil berwarna berbeda di atas judul (RENCANA, HARIAN, MINGGUAN, BULANAN). Warna dan bentuk label mengikuti mock dan dipastikan di I3-07.

## Tampilan umum

| Hal | Nilai |
| --- | ----- |
| Ukuran gambar | Lebar 680 px (kertas 340 px dengan skala 2x seperti `pixelRatio: 2` di web); tinggi mengikuti isi |
| Latar | Putih polos |
| Huruf | IBM Plex Mono (400, 500, 600), disertakan di repo |
| Warna teks | `#1E2B26` utama, `#5B6A63` untuk rincian kecil (misalnya "31 hari @ Rp 20.000") |
| Judul | Huruf besar, tebal 600, jarak antar huruf .06em, rata tengah |
| Garis | Ganda (`3px double`) di bawah judul dan di akhir; putus-putus (`1.5px dashed`) sebelum total |
| Kategori | Huruf besar tebal 600, subtotal di kanan |
| Pos | Menjorok 8 px, nama kiri, total kanan, rincian kecil di bawah nama |
| Total | Huruf besar tebal 600 |
| Penutup | Satu sampai tiga baris rata tengah |
| Pengiriman | Tautan berkode berkedaluwarsa (K37); halaman menyediakan unduhan PNG dalam resolusi penuh |

Aturan isi:

- Kategori atau pos yang tidak punya isi tidak ditampilkan.
- Angka memakai format Rupiah Indonesia (titik sebagai pemisah ribuan).
- Persentase memakai pembagian sisa terbesar sehingga selalu berjumlah 100%. Di struk harian dan mingguan, persentase hanya dihitung dari pengeluaran di luar jatah per kali (pos tiap hari dan Lainnya) dan hanya tampil kalau minimal dua kategori punya pengeluaran seperti itu (K20). Di struk rencana, persentase adalah komposisi alokasi.
- Baris BUFFER di struk harian dan mingguan hanya tampil kalau ada pos yang lewat atau Buffer terpakai pada periode itu. Tidak ada catatan tiga baris tentang "dihitung di rekap Minggu" (K22).
- Penutup menyebut penyebab, misalnya "Di atas batas: Makan (+5.000)." (K22).
- Pengeluaran **Lainnya** tampil sebagai pos di Sekunder dengan catatannya, dan diberi keterangan "diambil dari Buffer" (K24).

Perbedaan dengan Monthly Budgeting: struk bot tidak punya tepi bergerigi dan tidak punya latar gelap karena yang dikirim adalah berkas unduhan, bukan tampilan halaman.

## 1. Struk rencana

Dikirim setelah rencana dikunci dan lewat `/struk`. Baris tambahan dibanding web: saldo awal, pemasukan (kalau ada, sebagai baris tersendiri, bukan kategori keempat, K27), dana belum dialokasikan, saldo tersedia (saldo awal + pemasukan - tabungan). Pos tiap hari ditulis "N hari @ Rp X", pos per kali ditulis "jatah N kali @ Rp X", dan Buffer diberi label "dana cadangan" (K27). Contoh di bawah menampilkan keadaan setelah ada pemasukan Rp 200.000.

```
       RENCANA BULAN INI
         Desember 2026
================================
SALDO AWAL          Rp 6.500.000
PEMASUKAN             Rp 200.000
--------------------------------
POKOK               Rp 3.720.000
  Makan               Rp 620.000
    31 hari @ Rp 20.000
  Listrik & Air       Rp 500.000
    jatah 1 kali @ Rp 500.000
  Uang Kos          Rp 2.300.000
    jatah 1 kali @ Rp 2.300.000
  Bensin              Rp 300.000
    jatah 1 kali @ Rp 300.000

SEKUNDER            Rp 1.225.000
  Vitamin             Rp 200.000
    jatah 1 kali @ Rp 200.000
  Morning Coffee      Rp 625.000
    jatah 25 kali @ Rp 25.000
  Gym                 Rp 200.000
    jatah 4 kali @ Rp 50.000
  Buffer              Rp 200.000
    dana cadangan

TABUNGAN            Rp 1.000.000
  Haji              Rp 1.000.000
    jatah 1 kali @ Rp 1.000.000
--------------------------------
  pokok                      62%
  sekunder                   21%
  tabungan                   17%

TOTAL ALOKASI       Rp 5.945.000
Belum dialokasikan    Rp 755.000
Saldo tersedia      Rp 5.700.000
================================
Semoga cukup sampai akhir bulan
```

## 2. Struk harian

Dikirim jam 23.00 waktu lokal dan lewat `/hari`. Pos tiap hari menampilkan batas dan penanda LEWAT atau AMAN. Pos per kali menampilkan jatah (jumlah catatan dari jumlah kali, dan rupiah terpakai dari kuota). Bila catatan hari itu membuat kuota terlampaui, selisihnya diambil dari Buffer dan struk menulis "Jatah Gym sudah habis, dana Rp X diambil dari Buffer" (K21); kalimat penutup harian tidak berubah karenanya. Penutup: "Di atas batas: <pos> (+<selisih>). Mohon sesuaikan pengeluaran di hari berikutnya." atau "Pengeluaran kamu di batas aman."

```
           [ HARIAN ]
          REKAP HARIAN
     Rabu, 16 Desember 2026
================================
POKOK                  Rp 25.000
  Makan                Rp 25.000
    batas Rp 20.000  LEWAT 5.000

SEKUNDER               Rp 50.000
  Gym (jatah)          Rp 50.000
    jatah 1 dari 4 kali
    Rp 50.000 dari Rp 200.000

--------------------------------
BUFFER           sisa Rp 200.000

TOTAL HARI INI         Rp 75.000
================================
Di atas batas: Makan (+5.000).
Mohon sesuaikan pengeluaran di
hari berikutnya.
```

Persentase tidak tampil di contoh ini karena hanya Pokok yang punya pengeluaran di luar jatah. Hari tanpa catatan: struk singkat "tidak ada pengeluaran tercatat" (I4-03).

## 3. Struk mingguan

Dikirim Minggu 23.00 dan lewat `/minggu` (pekan berjalan). Menampilkan total pekan, hemat atau lewat (hanya pos tiap hari), jatah per kali, pengeluaran bulan ini, dan saldo tersisa. Baris BUFFER hanya tampil kalau ada kelebihan atau pemakaian, misalnya:

```
BUFFER dipotong      Rp 30.000
BUFFER sisa         Rp 170.000
```

Penutup: "Selamat, minggu ini kamu hemat Rp X." atau "Minggu ini lewat Rp X." (dan, kalau Buffer tidak cukup, baris "Pekan depan: Jajan -Rp 35.000" atau "Pekan depan: Gym -1 jatah (Rp 50.000), Rp 15.000 kembali ke Buffer" sesuai K34; potongan diusulkan lewat tombol [Setuju] [Ganti pos] sebelum berlaku). Kelebihan pekan pos tiap hari memotong Buffer di sini (K23).

```
         [ MINGGUAN ]
         REKAP MINGGUAN
    Sen 14 - Min 20 Des 2026
================================
POKOK                 Rp 120.000
  Makan               Rp 120.000
    batas 7 x 20.000  Rp 140.000

SEKUNDER              Rp 100.000
  Gym (jatah)         Rp 100.000
    jatah 2 dari 4 kali
    Rp 100.000 dari Rp 200.000
--------------------------------
TOTAL MINGGU INI      Rp 220.000
HEMAT MINGGU INI       Rp 20.000
--------------------------------
Total bulan ini     Rp 1.450.000
SALDO TERSISA       Rp 4.050.000
================================
Selamat, minggu ini kamu hemat
Rp 20.000.
```

## 4. Struk bulanan

Dikirim malam hari terakhir bulan dan lewat `/bulan` (isi sampai hari ini). Memuat saldo awal, pemasukan, tabungan disisihkan, rincian pos (batas dan hemat atau lewat), pengeluaran Lainnya beserta catatannya, pemakaian Buffer, total pengeluaran, hemat harian, dan saldo akhir. Contoh: Gym dipakai 5 kali dari jatah 4 sehingga Rp 50.000 diambil dari Buffer; Lainnya Rp 75.000 juga diambil dari Buffer.

```
         REKAP BULANAN
         Desember 2026
================================
SALDO AWAL          Rp 6.500.000
PEMASUKAN             Rp 200.000
Tabungan disisihkan Rp 1.000.000
--------------------------------
POKOK               Rp 3.670.000
  Makan               Rp 590.000
    batas 620.000  hemat 30.000
  Listrik & Air       Rp 500.000
  Uang Kos          Rp 2.300.000
  Bensin              Rp 280.000

SEKUNDER            Rp 1.125.000
  Vitamin             Rp 200.000
  Morning Coffee      Rp 600.000
    jatah 24 dari 25 kali
  Gym                 Rp 250.000
    jatah 5 dari 4 kali, LEWAT
  Lainnya              Rp 75.000
    sawer streamer 25.000
    beli baju 50.000
--------------------------------
BUFFER awal           Rp 200.000
  dipakai Gym        - Rp 50.000
  dipakai Lainnya    - Rp 75.000
BUFFER sisa            Rp 75.000
--------------------------------
TOTAL PENGELUARAN   Rp 4.795.000
Hemat harian (Makan)   Rp 30.000
SALDO AKHIR           Rp 905.000
================================
Bulan ini selesai. Sampai ketemu
```

Saldo akhir = saldo awal + pemasukan - tabungan - total pengeluaran (aturan 9 di PRD). Pemakaian Buffer adalah pembukuan dan tidak mengurangi saldo dua kali.

## 5. Pekan terpotong

Pekan yang terpotong pergantian bulan memakai rentang tanggal sebenarnya (misalnya Sen 28 - Kam 31 Des) dan bentuknya sama dengan struk mingguan. Batas pekan dihitung dari hari aktif di pekan itu saja. Rincian dikerjakan di I4-06.

## Catatan untuk Iterasi 3

- Bandingkan hasil gambar dengan `referensi/struk-web.png` berdampingan sebelum mencentang I3-01.
- Nama pos yang terlalu panjang dipotong dengan tanda "..." agar tidak menabrak nominal.
- Kertas memanjang otomatis; tidak ada batas jumlah pos selain batas wajar Telegram untuk ukuran gambar.
- Contoh di dokumen ini dipakai sebagai data uji snapshot (TC-xx di `00_Admin/test_case.md`).
