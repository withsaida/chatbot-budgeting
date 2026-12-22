# Roadmap — Chatbot Budgeting

Satu iterasi dianggap **selesai** kalau: semua butirnya tercentang, bukti selesainya ada, dan perubahan konsep sudah dicatat di `catatan_keputusan.md`.

Cara pakai: setelah satu butir selesai, ubah `[ ]` jadi `[x]`. Kalau butir sudah dikerjakan tapi harus diulang, beri tanda 🔁 di depannya. Butir yang dipindah atau tidak jadi dikerjakan boleh dihapus dan nomornya dirapikan, asal perubahannya dicatat di `catatan_keputusan.md`.

Kode seperti `I1-03` adalah nomor kebutuhan. Penjelasan lengkap dan bukti selesainya ada di `PRD.md`.

## Progress

| Iterasi | Isi singkat                                         | Status               |
| ------- | --------------------------------------------------- | -------------------- |
| 0       | Dokumen, repo, bot hidup di komputer sendiri        | ✅ Selesai           |
| 1       | Menyusun rencana bulan: saldo, pos, validasi, kunci | ✅ Selesai           |
| 2       | Mencatat pengeluaran lewat chat                     | 🟨 Sedang dikerjakan |
| 3       | Struk PNG (rencana, harian, mingguan, bulanan)      | ⬜ Belum             |
| 4       | Rekap otomatis, peringatan, hemat mingguan, Buffer  | ⬜ Belum             |
| 5       | Pemasukan dan ubah pos setelah dikunci              | ⬜ Belum             |
| 6       | Multi-user, retensi 3 bulan, hapus data             | ⬜ Belum             |
| 7       | Deploy, bot hidup 24 jam (garis finis)              | ⬜ Belum             |
| 8       | Form Mini App (opsional)                            | ⬜ Belum             |
| v2.0    | Ide dari bank ide yang dipilih                      | ⬜ Belum             |

Legenda: ⬜ Belum · 🟨 Sedang dikerjakan · ✅ Selesai · 🔁 Perlu diulang

---

## Iterasi 0 — Dokumen, repo, bot hidup di komputer sendiri

- [x] Folder proyek dan dokumen awal dibuat (PRD, roadmap, catatan keputusan, bank ide, README, `.gitignore`)
- [x] Struktur folder dibuat: `00_Admin`, `01_Kode`, `02_Desain`, `99_Arsip` (K18)
- [x] PRD disetujui pemilik (v0.3, 17 Des 2026)
- [x] Hal yang masih terbuka di catatan keputusan (bagian B) dijawab atau dijadwalkan (sisa B1 punya jadwal, I7-01)
- [x] I0-01 Repo GitHub dibuat (publik sejak 22 Des 2026) dan terhubung dengan folder lokal
- [x] I0-02 Bot dibuat lewat BotFather; token di `.env`, tidak masuk repo
- [x] I0-03 Proyek Node.js + TypeScript dengan grammY dan Vitest berjalan lokal dan membalas `/start`
- [x] I0-04 Papan GitHub Projects dan Issue Iterasi 1 dibuat
- [x] I0-05 `CLAUDE.md`, template prompt iterasi, dan prompt Iterasi 0 dan 1
- [x] I0-06 CI GitHub Actions (lint, tipe, tes) dan perlindungan `main`
- [x] I0-07 Diagram Mermaid awal (use case, empat proses, state, ER, sequence)
- [x] I0-08 `test_case.md` awal dan skrip UAT Iterasi 1

**Selesai kalau:** bot membalas `/start` dari komputer sendiri, token aman di luar repo, CI hijau dan `main` terlindungi, diagram, test case, `CLAUDE.md` dan prompt sudah ada, dan papan tugas Iterasi 1 sudah ada.

**Catatan belajar:** _isi sendiri_

## Iterasi 1 — Menyusun rencana bulan

- [x] I1-01 Pengguna baru dibuat otomatis; data terikat ke chat pengguna; grup diabaikan
- [x] I1-02 Zona waktu (default WIB; WITA, WIT lewat `/zona`)
- [x] I1-03 `/setup`: saldo awal dan tanggal mulai; jumlah hari aktif tampil
- [x] I1-04 Tambah pos lewat tombol dan teks satu baris (nama, kategori, nominal, satuan, jumlah kali)
- [x] I1-05 Ubah dan hapus pos; tolak nama kembar; pos Buffer otomatis
- [x] I1-06 Total pos, total per kategori, total alokasi, persentase kategori
- [x] I1-07 Alokasi melebihi saldo awal: kunci ditolak, kekurangan dan pos berlebih ditandai
- [x] I1-08 Alokasi kurang dari saldo awal: pop-up dana belum dialokasikan
- [x] I1-09 Kunci rencana, pesan sisihkan tabungan, tombol "Sudah kusisihkan"
- [x] I1-10 Urutan korban pos Sekunder (bawaan dari bawah, bisa diubah)

**Selesai kalau:** aku bisa menyusun rencana satu bulan lewat chat, bot menolak alokasi yang melebihi saldo, dan setelah dikunci saldo awal tidak bisa diubah.

**Catatan belajar:** _isi sendiri_

## Iterasi 2 — Mencatat pengeluaran

- [x] I2-01 Catat lewat teks bebas (`makan 25000`, `25rb`, `1jt`); balasan menyebut total pos hari itu terhadap batas
- [x] I2-02 Pos tidak dikenali atau ambigu: tombol pilih pos, terakhir "Lainnya (di luar pos)"
- [x] I2-03 Nominal tidak valid ditolak dengan pesan jelas
- [x] I2-04 `/hari` menampilkan catatan hari ini (teks dulu)
- [x] I2-05 `/undo`: pilih catatan hari ini, ubah nominal atau hapus
- [x] I2-06 Catatan disimpan menurut tanggal lokal pengguna
- [x] I2-07 Lainnya: catatan wajib, diambil dari Buffer

**Selesai kalau:** satu pesan singkat langsung tercatat, dan `/hari` menampilkan total yang benar per pos dan per kategori.

**Catatan belajar:** _isi sendiri_

## Iterasi 3 — Struk PNG

- [ ] I3-01 Halaman web cetak struk (GitHub Pages) mengikuti gambar acuan
- [ ] I3-02 Struk rencana terkirim sebagai tautan berkode berkedaluwarsa plus ringkasan teks, dengan unduh PNG
- [ ] I3-03 Struk harian (dipakai `/hari`)
- [ ] I3-04 Struk mingguan (dipakai `/minggu`)
- [ ] I3-05 Banyak pos dan nama panjang tetap rapi
- [ ] I3-06 Struk bulanan (otomatis akhir bulan dan `/bulan`)
- [ ] I3-07 Label jenis dan nama berkas unduhan `YYYY-MM-DD_jenis.png`
- [ ] I3-08 Server HTTP kecil menyajikan data struk dengan kode berkedaluwarsa

**Selesai kalau:** keempat jenis struk terkirim sebagai PNG yang bisa diunduh dan tampilannya sama dengan versi web.

**Catatan belajar:** _isi sendiri_

## Iterasi 4 — Rekap otomatis dan peringatan

- [ ] I4-01 Penjadwal 23.00 waktu lokal; kirim sekali; rekap yang terlewat dikirim setelah bot hidup lagi
- [ ] I4-02 Rekap harian dengan penutup yang menyebut penyebab ("Di atas batas: Makan (+5.000)") atau "di batas aman"
- [ ] I4-03 Hari tanpa catatan tetap mendapat rekap singkat
- [ ] I4-04 Jatah pos per kali tampil di rekap dan ditandai saat lewat kuota
- [ ] I4-05 Rekap mingguan Minggu 23.00 dengan hemat atau lewat, sisa Buffer, saldo tersisa
- [ ] I4-06 Pekan terpotong, rekap akhir bulan, dan struk bulanan otomatis
- [ ] I4-07 Kelebihan pekan pos tiap hari dipotong dari Buffer sebagai pembukuan, dengan peringatan kalau tidak cukup
- [ ] I4-08 Jatah habis langsung mengambil dari Buffer dengan pesan
- [ ] I4-09 Kekurangan Buffer diusulkan dipotongkan ke pos Sekunder menurut urutan korban (tombol Setuju dan Ganti pos), berlaku pekan berikutnya

**Selesai kalau:** rekap harian dan mingguan tiba sendiri di jam yang benar, tanpa dobel dan tanpa terlewat, dengan pesan batas dan hemat yang sesuai catatan.

**Catatan belajar:** _isi sendiri_

## Iterasi 5 — Pemasukan dan ubah pos

- [ ] I5-01 `/masuk` mencatat pemasukan ke dana belum dialokasikan
- [ ] I5-02 Pop-up alokasi setelah pemasukan
- [ ] I5-03 `/ubah` dan hapus jatah setelah dikunci; hari lalu tetap memakai nilai lama
- [ ] I5-04 Pemasukan tampil sebagai baris terpisah di struk

**Selesai kalau:** pemasukan di tengah bulan dan perubahan pos tidak merusak saldo awal maupun hitungan hari-hari sebelumnya.

**Catatan belajar:** _isi sendiri_

## Iterasi 6 — Multi-user dan retensi data

- [ ] I6-01 `/start` menjelaskan data yang disimpan dan masa simpan 3 bulan
- [ ] I6-02 Penghapusan data bergulir tiap tanggal 1 (jendela 3 bulan)
- [ ] I6-03 `/hapus_data` dengan konfirmasi dua langkah
- [ ] I6-04 Batas laju per pengguna; hanya chat pribadi
- [ ] I6-05 Uji dengan minimal 3 akun dan 2 zona waktu
- [ ] I6-06 Cadangan database (kalau ada) ikut aturan retensi
- [ ] I6-07 `/riwayat`: lihat struk bulanan bulan-bulan dalam jendela 3 bulan

**Selesai kalau:** beberapa orang bisa memakai bot bersamaan tanpa saling melihat data, dan data lama hilang sesuai jendela 3 bulan.

**Catatan belajar:** _isi sendiri_

## Iterasi 7 — Deploy (garis finis)

- [ ] I7-01 Hosting dipilih setelah cek ulang syarat dan harga; keputusan dicatat
- [ ] I7-02 Konfigurasi lewat `.env`, database di volume, bisa dijalankan dengan Docker
- [ ] I7-03 Bot hidup minimal 7 hari tanpa campur tangan, menyala lagi otomatis kalau mati
- [ ] I7-04 README dengan cara pakai, tangkapan layar struk, tautan bot
- [ ] I7-05 Repo siap publik: tidak ada token atau data di berkas maupun riwayat commit
- [ ] I7-06 Alamat HTTPS data struk (CORS terbatas), tautan mati bila data dihapus atau kedaluwarsa

**Selesai kalau:** bot hidup 24 jam di hosting, repo siap ditunjukkan sebagai portofolio, dan tidak ada rahasia di repo.

**Catatan belajar:** _isi sendiri_

## Iterasi 8 — Form Mini App (opsional)

- [ ] I8-01 Halaman Mini App tambah dan ubah pos (dropdown, pratinjau total) di GitHub Pages
- [ ] I8-02 Bot memverifikasi `initData`
- [ ] I8-03 Form menggantikan alur teks untuk rencana; teks satu baris tetap jadi cadangan

**Selesai kalau:** rencana bisa dibuat lewat form dan hasilnya sama dengan lewat teks.

**Catatan belajar:** _isi sendiri_

## v2.0 — Dari bank ide

Dipilih dari `bank_ide.md` setelah Iterasi 7 selesai. Belum dijadwalkan.
