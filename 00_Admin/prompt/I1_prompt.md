# Prompt Iterasi 1

Iterasi 1 terlalu besar untuk satu PR, jadi dibagi tiga (satu cabang, satu PR, satu UAT, satu Merge masing-masing). Jalankan A dulu; setelah di-merge dan kamu kembali ke `main` yang bersih (lihat `panduan_git.md`), baru B, lalu C. Jalankan prompt hanya setelah Iterasi 0 di-merge dan proteksi cabang aktif.

## Prompt A: pengguna dan zona waktu (I1-01, I1-02)

~~~
Kerjakan I1-01 dan I1-02 dari ROADMAP.

Baca dulu CLAUDE.md, PRD (bagian Alur pengguna, Aturan hitung butir 18, Privasi dan retensi), diagram 02_Desain/diagram/07_er.md, dan TC-068, TC-074, TC-075 di 00_Admin/test_case.md.

Langkah:
1. Pastikan di main yang bersih dan terbaru. Buat cabang feat/I1-01-users-timezone.
2. Buat lapisan database SQLite (better-sqlite3) dengan migrasi sederhana berurutan. Tabel awal: pengguna (chat_id, zona_waktu, dibuat) sesuai diagram ER. Simpan hanya chat_id, zona waktu, dan waktu dibuat; jangan simpan nama atau username Telegram.
3. Pengguna dibuat otomatis saat /start; semua data terikat ke chat_id; pesan dari grup atau channel diabaikan (hanya chat pribadi).
4. /zona menampilkan zona aktif (bawaan WIB) dan tombol WIB, WITA, WIT untuk menggantinya; perubahan tersimpan.
5. Tulis tes dulu dari TC-068, TC-074, TC-075 (skenario dengan Telegram palsu), lalu kode.
6. Lint, typecheck, test hijau. Commit per butir. Perbarui ROADMAP dan status TC. Push dan buka PR sesuai CLAUDE.md. Berhenti di PR.

Di akhir beri tahu langkah UAT U1-01 dan U1-02 dari 00_Admin/uat/UAT_Iterasi_1.md.
~~~

## Prompt B: hitungan murni (I1-03, I1-06, I1-07, I1-08)

~~~
Kerjakan I1-03, I1-06, I1-07, dan I1-08 dari ROADMAP, sebagai fungsi murni (tanpa Telegram dan tanpa database) di 01_Kode/bot/src/lib/.

Baca dulu CLAUDE.md, PRD bagian Aturan hitung butir 1 sampai 6, 16, 20, dan TC-001 sampai TC-008, TC-014 sampai TC-022 di 00_Admin/test_case.md.

Langkah:
1. Pastikan di main yang bersih dan terbaru. Buat cabang feat/I1-03-calculations.
2. Tulis tes dulu untuk semua TC di atas dengan angka yang tertulis di TC (gagal), lalu implementasi: parser nominal (25000, 25.000, 25rb, 25k, 1jt, 2,5jt, batas 12 digit, tolak nol dan negatif), hari aktif dari tanggal mulai, total pos (tiap hari dan per kali), total alokasi, dana belum dialokasikan, validasi alokasi terhadap saldo awal (kurang Rp X dan urutan pos Sekunder terbesar lebih dulu), dan persentase dengan pembagian sisa terbesar.
3. Setelah fungsi murni lulus, hubungkan ke bot: /setup menerima saldo awal dan tanggal mulai hari ini lalu menampilkan hari aktif; ringkasan alokasi; tombol Kunci menampilkan penolakan atau pop-up dana belum dialokasikan (tombol Jadikan Buffer, Tambah ke pos, Biarkan).
4. Lint, typecheck, test hijau. Commit per butir. Perbarui ROADMAP dan status TC. Push dan buka PR. Berhenti di PR.

Jangan menambah aturan di luar PRD. Kalau angka di TC bertentangan dengan PRD, berhenti dan tanyakan.

Di akhir beri tahu langkah UAT U1-03, U1-06, U1-07, U1-08.
~~~

## Prompt C: pos, urutan korban, dan kunci (I1-04, I1-05, I1-09, I1-10)

> Tambahan 22 Des 2026: pos baru bisa dibuat di sini, jadi penyambungan I1-06, I1-07, dan I1-08 ke bot (ringkasan alokasi, tombol Kunci, penolakan, pop-up dana belum dialokasikan) ikut Prompt C, termasuk UAT U1-06 sampai U1-08. Fungsi hitungnya sudah dibuat di PR Prompt B.

~~~
Kerjakan I1-04, I1-05, I1-09, dan I1-10 dari ROADMAP.

Baca dulu CLAUDE.md, PRD (aturan hitung butir 3, 7, 15, 24; K25, K32, K34), spesifikasi_struk.md bagian struk rencana, dan TC-009 sampai TC-013, TC-023 sampai TC-026.

Langkah:
1. Pastikan di main yang bersih dan terbaru. Buat cabang feat/I1-04-pos-lock.
2. Tabel rencana dan pos sesuai diagram ER (pos punya kategori, satuan, nominal, jumlah_kali, urutan_korban, sistem).
3. Tambah pos lewat tombol (kategori, satuan) dan teks satu baris (`makan 20rb/hari pokok`, `gym 50rb x4 sekunder`); bila kategori tidak disebut, tanyakan lewat tombol. Ubah dan hapus pos. Tolak nama kembar (huruf besar atau kecil dianggap sama). Pos Buffer otomatis ada di Sekunder, tidak bisa dihapus atau diganti nama, nominalnya boleh Rp 0.
4. Urutan korban pos Sekunder: bawaan dari pos paling bawah, bisa diatur lewat tombol, Buffer tidak masuk urutan.
5. Kunci rencana: saldo awal terkunci; kirim pesan sisihkan tabungan dengan tombol "Sudah kusisihkan" (hanya bila ada pos Tabungan); kirim ringkasan teks rencana. Struk web belum dibuat di iterasi ini, jadi tautan struk ditunda ke Iterasi 3; tulis TODO yang jelas di kode dan di PR.
6. Tes dulu untuk TC di atas. Lint, typecheck, test hijau. Commit per butir. Perbarui ROADMAP dan status TC. Push dan buka PR. Berhenti di PR.

Di akhir beri tahu langkah UAT U1-04, U1-05, U1-09, U1-10 (U1-09 butir "tautan struk" belum berlaku sampai Iterasi 3).
~~~
