# Test case — Chatbot Budgeting

Versi 0.1 · 17 Des 2026. Mengikuti PRD v0.3.

Setiap test case (TC) menyebut aturan hitung di PRD (nomor atau K), butir roadmap yang diuji, dan lapisan pengujian (K31). Angka berasal dari contoh di PRD dan `02_Desain/spesifikasi_struk.md`.

**Lapisan:** Unit = fungsi hitung (Vitest, tes dulu); Skenario = percakapan dengan Telegram palsu dan jam simulasi; Snapshot = gambar struk dibandingkan dengan acuan; UAT = dijalankan Saida di Telegram sungguhan (`uat/`).

**Cara memakai:** sebelum mengerjakan sebuah butir roadmap, TC yang menyebut butir itu ditulis dulu sebagai tes (gagal), lalu kode dibuat sampai lulus. Kolom Status diisi saat PR dibuka.

| ID | Kelompok | Uji | Masukan | Hasil yang diharapkan | Aturan | Roadmap | Lapisan | Status |
| -- | -------- | --- | ------- | --------------------- | ------ | ------- | ------- | ------ |
| TC-001 | Parsing | Nominal polos | `25000` | 25.000 | 20 | I2-01 | Unit | ✅ |
| TC-002 | Parsing | Titik ribuan | `25.000` | 25.000 | 20 | I2-01 | Unit | ✅ |
| TC-003 | Parsing | Singkatan rb dan k | `25rb`, `25k` | 25.000 dan 25.000 | 20 | I2-01 | Unit | ✅ |
| TC-004 | Parsing | Juta dan desimal | `1jt`, `2,5jt`, `25,5rb` | 1.000.000; 2.500.000; 25.500 | 20 | I1-03 | Unit | ✅ |
| TC-005 | Parsing | Nominal nol atau negatif | `makan 0`, `makan -5000` | Ditolak dengan pesan jelas | 20 | I2-03 | Unit | ✅ |
| TC-006 | Parsing | Terlalu panjang | `makan 9999999999999` (13 digit) | Ditolak (maksimal 12 digit) | 20 | I2-03 | Unit | ✅ |
| TC-007 | Parsing | Tanpa angka | `makan` | Ditolak, bot meminta nominal | 20 | I2-03 | Unit | ✅ |
| TC-008 | Parsing | Urutan nama dan angka | `makan 25000`, `25.000 makan` | Keduanya tercatat ke Makan | - | I2-01 | Unit | ✅ |
| TC-009 | Parsing pos | Teks satu baris tiap hari | `makan 20rb/hari pokok` | Pos Makan, Pokok, tiap hari, 20.000 | 3 | I1-04 | Unit | ✅ |
| TC-010 | Parsing pos | Teks satu baris per kali | `gym 50rb x4 sekunder` | Pos Gym, Sekunder, per kali, 50.000 x 4 | 3 | I1-04 | Unit | ✅ |
| TC-011 | Parsing pos | Kategori tidak disebut | `kos 900rb` | Bot menanyakan kategori lewat tombol | 3 | I1-04 | Skenario | ✅ |
| TC-012 | Pos | Nama kembar | Tambah `makan` setelah `Makan` | Ditolak: Nama pos sudah ada | - | I1-05 | Unit | ✅ |
| TC-013 | Pos | Buffer tidak bisa dihapus atau diganti nama | Hapus atau ubah nama Buffer | Ditolak; tombol hapus tidak ada | 15 | I1-05 | Skenario | ✅ |
| TC-014 | Hitung | Hari aktif mulai tanggal 1 | Mulai 1 Des 2026 | 31 hari | 2 | I1-03 | Unit | ✅ |
| TC-015 | Hitung | Hari aktif mulai tengah bulan | Mulai 17 Des 2026 | 15 hari | 2 | I1-03 | Unit | ✅ |
| TC-016 | Hitung | Bulan pendek | Mulai 1 Feb 2027 | 28 hari | 2 | I1-03 | Unit | ✅ |
| TC-017 | Hitung | Total pos tiap hari | Makan 20.000, mulai tgl 1 dan tgl 17 | 620.000 dan 300.000 | 3 | I1-06 | Unit | ✅ |
| TC-018 | Hitung | Total pos per kali | Gym 50.000 x 4 | 200.000 | 3 | I1-06 | Unit | ✅ |
| TC-019 | Hitung | Persentase sisa terbesar | [1.550.000, 510.000, 500.000] | 61%, 20%, 19% (jumlah 100) | 16 | I1-06 | Unit | ✅ |
| TC-020 | Validasi | Alokasi melebihi saldo | Saldo 1.750.000, alokasi 2.500.000 | Kunci ditolak, kurang 750.000, pos Sekunder terbesar lebih dulu dengan tombol Ubah | 6 | I1-07 | Skenario | ✅ |
| TC-021 | Validasi | Alokasi kurang dari saldo | Saldo 2.500.000, alokasi 1.750.000 | Pop-up dana belum dialokasikan Rp 750.000; boleh kunci | 6 | I1-08 | Skenario | ✅ |
| TC-022 | Validasi | Alokasi pas | Saldo sama dengan alokasi | Tidak ada pop-up; boleh kunci | 6 | I1-08 | Unit | ✅ |
| TC-023 | Kunci | Pesan tabungan | Kunci dengan pos Tabungan 1.000.000 | Pesan sisihkan Rp 1.000.000 dan tombol Sudah kusisihkan | 7 | I1-09 | Skenario | ✅ |
| TC-024 | Kunci | Tanpa pos Tabungan | Kunci tanpa Tabungan | Pesan tabungan tidak muncul | 7 | I1-09 | Skenario | ✅ |
| TC-025 | Kunci | Saldo awal terkunci | Ubah saldo awal setelah kunci | Ditolak | K13 | I1-09 | Skenario | ✅ |
| TC-026 | Urutan korban | Bawaan dan ubah | Pos Sekunder Kopi, Jajan, Gym | Bawaan dari pos paling bawah; bisa diubah; Buffer tidak ada dalam urutan | 24 | I1-10 | Unit | ✅ |
| TC-027 | Catat | Total hari terhadap batas | `makan 10000` lalu `makan 15000` | Total 25.000 dari batas 20.000; LEWAT 5.000 | 10 | I2-01 | Skenario | ✅ |
| TC-028 | Catat | Tepat di batas | Makan total 20.000 sehari | Aman (lewat hanya bila lebih dari nominal) | 10 | I2-01 | Unit | ✅ |
| TC-029 | Catat | Pos tak dikenal | `kopi 15000` tanpa pos Kopi | Tombol pos, pilihan terakhir Lainnya | - | I2-02 | Skenario | ✅ |
| TC-030 | Catat | Pos Tabungan tidak ditawarkan | Lihat tombol pos | Tabungan tidak ada | 8 | I2-02 | Skenario | ✅ |
| TC-031 | Lainnya | Catatan wajib | Pilih Lainnya, catatan kosong | Ditolak; catatan harus diisi | 22 | I2-07 | Skenario | ✅ |
| TC-032 | Lainnya | Teks asal jadi catatan | `sawer streamer 25000` lalu Lainnya | Tercatat 25.000, catatan sawer streamer, Buffer berkurang 25.000 | 22 | I2-07 | Skenario | ✅ |
| TC-033 | Lainnya | Ketik lainnya atau buffer langsung | `lainnya 25000`, `buffer 25000` | Bot meminta catatan lalu mencatat ke Buffer | 22 | I2-07 | Skenario | ✅ |
| TC-034 | Lainnya | Buffer Rp 0 | Lainnya 50.000 saat Buffer 0 | Tidak ditolak (K35); kekurangan 50.000 masuk perhitungan K34 | 24 | I2-07 | Unit | 🟨 |
| TC-035 | Jatah | Jatah dan rupiah terpakai | Gym 2 catatan 50.000 | jatah 2 dari 4 kali, Rp 100.000 dari Rp 200.000 | 13 | I4-04 | Unit | ⬜ |
| TC-036 | Jatah | Jatah habis | Gym ke-5 (50.000) pada jatah 4 kali | Buffer berkurang 50.000; pesan Jatah Gym sudah habis, dana Rp 50.000 diambil dari Buffer; kalimat penutup harian tidak berubah | 13 | I4-08 | Unit | ⬜ |
| TC-037 | Jatah | Jatah habis saat Buffer kurang | Gym ke-5 dengan Buffer 20.000 | Buffer jadi 0; kekurangan 30.000 masuk K34 | 13, 24 | I4-08 | Unit | ⬜ |
| TC-038 | Undo | Undo setelah jatah habis | `/undo` setelah TC-036 | Catatan hilang dan Buffer kembali 50.000 | - | I2-05 | Skenario | ⬜ |
| TC-039 | Undo | Undo biasa | `/undo`, pilih catatan, Hapus, Ya | Catatan itu hilang, total berkurang | - | I2-05 | Skenario | ✅ |
| TC-040 | Persentase | Jatah tidak dihitung | Hari hanya berisi Gym | Persentase tidak tampil (K20) | 16 | I4-02 | Unit | ⬜ |
| TC-041 | Persentase | Dua kategori punya pengeluaran biasa | Makan 25.000 dan Kopi 10.000 | Persentase tampil, jumlah 100 | 16 | I4-02 | Unit | ⬜ |
| TC-042 | Rekap harian | Penutup menyebut penyebab | Makan lewat 5.000 | Di atas batas: Makan (+5.000). Mohon sesuaikan pengeluaran di hari berikutnya. | 11 | I4-02 | Snapshot | ⬜ |
| TC-043 | Rekap harian | Batas aman | Semua pos di bawah batas | Pengeluaran kamu di batas aman. | 11 | I4-02 | Unit | ⬜ |
| TC-044 | Rekap harian | Hari tanpa catatan | Tidak ada catatan | Rekap singkat tidak ada pengeluaran tercatat | - | I4-03 | Skenario | ⬜ |
| TC-045 | Rekap harian | Baris Buffer hanya bila perlu | Hari tanpa kelebihan | Baris BUFFER tidak tampil (K22) | 21 | I4-02 | Snapshot | ⬜ |
| TC-046 | Mingguan | Hemat bersih | Makan batas 7 x 20.000, dicatat 120.000 | Hemat 20.000: Selamat, minggu ini kamu hemat Rp 20.000. | 14 | I4-05 | Unit | ⬜ |
| TC-047 | Mingguan | Lewat bersih | Makan dicatat 170.000 dengan batas 140.000 | Minggu ini lewat Rp 30.000; Buffer dipotong 30.000 | 14, 15 | I4-07 | Unit | ⬜ |
| TC-048 | Mingguan | Hari boros dan hemat saling menutup | Senin 30.000, Selasa 10.000 (batas 20.000) | Netto 0 untuk dua hari itu | 14 | I4-05 | Unit | ⬜ |
| TC-049 | Mingguan | Pekan pertama terpotong | Mulai Selasa 1 Des 2026 | Pekan 1 Des punya 6 hari aktif; batas 120.000 | 14 | I4-06 | Unit | ⬜ |
| TC-050 | Mingguan | Pekan terakhir terpotong | Sen 28 sampai Kam 31 Des | 4 hari aktif; batas 80.000 | 14 | I4-06 | Unit | ⬜ |
| TC-051 | Mingguan | Mulai hari Minggu | Mulai Minggu 6 Des | Pekan pertama 1 hari aktif; batas 20.000 | 14 | I4-06 | Unit | ⬜ |
| TC-052 | Saldo | Saldo tersisa | Saldo awal 6.500.000, tabungan 1.000.000, pengeluaran 1.450.000 | 4.050.000 | 9 | I4-05 | Unit | ⬜ |
| TC-053 | Saldo | Buffer tidak mengurangi saldo dua kali | Kelebihan 30.000 memotong Buffer | Saldo tersisa hanya turun oleh pengeluaran nyata | 9, 15 | I4-07 | Unit | ⬜ |
| TC-054 | K34 | Potong pos pertama dalam urutan | Kekurangan 35.000, urutan Jajan pertama | Jajan dipotong 35.000 mulai Senin berikutnya | 24 | I4-09 | Unit | ⬜ |
| TC-055 | K34 | Potong per satu jatah | Kekurangan 35.000, Gym pertama (50.000 per jatah) | Gym -1 jatah; 15.000 kembali ke Buffer | 24 | I4-09 | Unit | ⬜ |
| TC-056 | K34 | Pos habis dilewati | Pos pertama sisa alokasinya 0 | Dilewati, lanjut ke pos berikutnya | 24 | I4-09 | Unit | ⬜ |
| TC-057 | K34 | Tidak melebihi sisa alokasi | Kekurangan 100.000, pos pertama sisa 40.000 | Potong 40.000, sisanya ke pos berikutnya | 24 | I4-09 | Unit | ⬜ |
| TC-058 | K34 | Sekunder tidak cukup | Kekurangan melebihi seluruh sisa Sekunder | Sisanya mengurangi saldo tersisa dengan peringatan | 24 | I4-09 | Unit | ⬜ |
| TC-059 | K34 | Pokok dan Tabungan tidak dipotong | Sekunder tidak cukup | Pos Pokok dan Tabungan tidak berubah | 24 | I4-09 | Unit | ⬜ |
| TC-060 | K34 | Pengguna mengganti pos | Tekan Ganti pos dan pilih Kopi | Potongan jatuh ke Kopi; hanya berlaku setelah disetujui | 24 | I4-09 | Skenario | ⬜ |
| TC-061 | Pemasukan | Pemasukan tengah bulan | `/masuk 200rb dari pacar` | Dana belum dialokasikan +200.000; saldo awal sama | 17 | I5-01 | Skenario | ⬜ |
| TC-062 | Pemasukan | Pilihan alokasi | Tambah ke pos, Buffer, tabungan, biarkan | Tiap pilihan mengubah angka yang benar; tabungan mengingatkan menyisihkan | 17 | I5-02 | Skenario | ⬜ |
| TC-063 | Pemasukan | Baris pemasukan di struk | Struk rencana setelah pemasukan | Baris Pemasukan tersendiri; saldo tersedia benar | - | I5-04 | Snapshot | ⬜ |
| TC-064 | Ubah pos | Nominal berubah dari hari ini | Makan 20.000 ke 25.000 tanggal 17 | Batas tanggal 1 sampai 16 tetap 20.000 | 19 | I5-03 | Unit | ⬜ |
| TC-065 | Ubah pos | Hapus satu jatah | Gym 4 ke 3 kali | Kuota 150.000; 50.000 kembali ke dana belum dialokasikan | 19, K39 | I5-03 | Unit | ⬜ |
| TC-066 | Ubah pos | Jatah di bawah yang terpakai | Gym sudah 3 kali, turunkan ke 2 | Ditolak dengan pesan jelas | 19, K39 | I5-03 | Unit | ⬜ |
| TC-067 | Ubah pos | Total melebihi saldo | Naikkan nominal hingga alokasi melebihi saldo awal + pemasukan | Ditolak, kurang Rp X | 19 | I5-03 | Unit | ⬜ |
| TC-068 | Waktu | Zona waktu bawaan dan ganti | `/zona` ke WITA | Rekap 23.00 mengikuti WITA | 18 | I1-02 | Skenario | 🟨 |
| TC-069 | Waktu | Catatan 23.30 masuk hari itu | Catat 23.30 WIB | Masuk hari itu dan ikut rekap mingguan; bot memberi tahu rekap harian sudah terkirim (K38) | 18 | I2-06 | Skenario | 🟨 |
| TC-070 | Jadwal | Rekap terkirim sekali | Penjadwal berjalan dua kali pada menit 23.00 | Satu rekap | - | I4-01 | Skenario | ⬜ |
| TC-071 | Jadwal | Bot mati lalu hidup | Mati 22.50, hidup 23.20 hari yang sama | Rekap terkirim satu kali | - | I4-01 | Skenario | ⬜ |
| TC-072 | Jadwal | Tiga akun dua zona | 3 akun, WIB dan WITA | Masing-masing tiba pukul 23.00 lokalnya | - | I6-05 | Skenario | ⬜ |
| TC-073 | Jadwal | Pergantian bulan | 31 Des 23.00 | Struk bulanan terkirim bersama rekap harian | - | I4-06 | Skenario | ⬜ |
| TC-074 | Multi-user | Data terpisah | Dua akun berbeda | Tidak saling melihat data | - | I1-01 | Skenario | ✅ |
| TC-075 | Multi-user | Grup diabaikan | Kirim pesan di grup | Tidak ada respons | - | I6-04 | Skenario | ✅ |
| TC-076 | Multi-user | Batas laju | Pesan beruntun berlebihan | Ditolak sementara | - | I6-04 | Skenario | ⬜ |
| TC-077 | Retensi | Jendela 3 bulan | Data Jan sampai Mar, tanggal 1 April | Jan terhapus, Feb sampai Apr tetap | K15 | I6-02 | Unit | ⬜ |
| TC-078 | Retensi | Hapus data dua langkah | `/hapus_data` lalu konfirmasi | Semua data hilang; `/pos` kosong | K15 | I6-03 | Skenario | ⬜ |
| TC-079 | Retensi | Tautan mati setelah hapus | Buka tautan setelah `/hapus_data` | Pesan data tidak tersedia | K37 | I7-06 | Skenario | ⬜ |
| TC-080 | Riwayat | Pilih bulan | `/riwayat` dengan data Okt, Nov, Des | Tiga tombol bulan; struk bulanan sesuai hitungan ulang | K33 | I6-07 | Skenario | ⬜ |
| TC-081 | Riwayat | Bulan di luar jendela | Pilih bulan yang sudah dihapus | Data sudah dihapus sesuai masa simpan 3 bulan | K33 | I6-07 | Skenario | ⬜ |
| TC-082 | Riwayat | Bulan tanpa rencana | Pilih bulan tanpa rencana | Pesan jelas, tidak error | K33 | I6-07 | Skenario | ⬜ |
| TC-083 | Struk web | Kode kedaluwarsa | Buka tautan setelah masa berlaku | Data tidak tersedia | K37 | I3-08 | Unit | ⬜ |
| TC-084 | Struk web | Kode palsu | Buka dengan kode acak | Ditolak tanpa membocorkan apa pun | K37 | I3-08 | Unit | ⬜ |
| TC-085 | Struk web | Data tidak di URL | Periksa tautan | Hanya kode acak, tanpa angka keuangan | K37 | I3-08 | Unit | ⬜ |
| TC-086 | Struk web | Asal CORS | Permintaan dari domain lain | Ditolak | K37 | I7-06 | Skenario | ⬜ |
| TC-087 | Struk | Empat jenis berbeda | Buka rencana, harian, mingguan, bulanan | Label dan judul berbeda | K26 | I3-07 | Snapshot | ⬜ |
| TC-088 | Struk | Contoh spesifikasi | Data contoh `spesifikasi_struk.md` | Keluaran sama dengan contoh | - | I3-03, I3-04, I3-06 | Snapshot | ⬜ |
| TC-089 | Struk | 30 pos | Rencana 30 pos | Tetap rapi, kertas memanjang | - | I3-05 | Snapshot | ⬜ |
| TC-090 | Struk | Nama pos panjang | Nama 60 karakter | Dipotong dengan ... | - | I3-05 | Snapshot | ⬜ |
| TC-091 | Struk | Nama berkas unduhan | Unduh struk harian 16 Des | `2026-12-16_harian.png` | K26 | I3-07 | Skenario | ⬜ |
| TC-092 | Keamanan | Token tidak di repo | Periksa `git status` dan riwayat | `.env` tidak muncul; token tidak ada di riwayat | - | I0-02, I7-05 | Skenario | ✅ |
| TC-093 | Parsing | Bentuk tambahan | `2.5jt`, `25 rb`, `Rp 25000` | 2.500.000; 25.000; 25.000 | 20 | I1-03 | Unit | ✅ |

Legenda status: ⬜ belum · 🟨 tes sudah ditulis · ✅ lulus · ❌ gagal.

## Kasus tepi yang sudah tercakup

Jatah habis lalu Buffer habis (TC-037, 058), pemasukan di tengah pekan (TC-061), ubah nominal di tengah bulan (TC-064), mulai bulan di hari Minggu (TC-051), pekan pertama dan terakhir terpotong (TC-049, 050), `/undo` setelah jatah habis (TC-038), bentuk input nominal (TC-001 sampai 004), hari tanpa catatan (TC-044), pergantian bulan (TC-073), Lainnya tanpa catatan (TC-031), Lainnya saat Buffer Rp 0 (TC-034).

## Kasus yang belum ada (tambahkan saat ketemu)

- Dua pengguna menekan tombol yang sama hampir bersamaan.
- Pengguna memblokir bot lalu membuka lagi.
- Pergantian zona waktu di tengah hari.
- Pergantian waktu musim panas tidak berlaku di Indonesia, jadi tidak diuji.
