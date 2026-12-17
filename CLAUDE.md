# CLAUDE.md — aturan kerja untuk Claude Code

Proyek: **Chatbot Budgeting**, bot Telegram pencatat pengeluaran terhadap rencana uang bulanan. Pemilik: Saida (GitHub `withsaida`). Bahasa: Indonesia santai untuk percakapan dan dokumen; kode, nama berkas kode, dan pesan commit mengikuti aturan di bawah.

## Sumber kebenaran (baca sebelum bekerja)

1. `00_Admin/PRD.md` (v0.3, disetujui 17 Des 2026) adalah hukum. Aturan hitung ada di bagian "Aturan hitung".
2. `00_Admin/ROADMAP.md` dan ID butir (I0-01, I1-03, dan seterusnya). Kerjakan **satu butir atau satu kelompok kecil per cabang**.
3. `00_Admin/catatan_keputusan.md` (K dan B). Jangan membalik keputusan Terkunci tanpa persetujuan Saida.
4. `00_Admin/test_case.md` (TC) dan `00_Admin/uat/`.
5. `02_Desain/spesifikasi_struk.md` dan `02_Desain/diagram/`.

Kalau dokumen dan keinginan Saida bertentangan, **berhenti dan tanyakan**, jangan memilih sendiri. Kalau kamu menemukan celah di PRD, catat di PR sebagai pertanyaan; jangan diam-diam mengubah aturan.

## Cara kerja per tugas

1. Pastikan berada di `main` yang bersih dan terbaru, lalu buat cabang `feat/I1-03-nama-singkat` (atau `fix/`, `docs/`, `chore/`). **Jangan bekerja di `main`.**
2. Baca butir roadmap, aturan PRD, dan TC yang menyebutnya.
3. **Tes dulu** untuk logika hitung dan struk: tulis tes dari TC (gagal), lalu kode sampai lulus. Untuk bagian lain, tes menyusul tapi tetap ada.
4. Perubahan kecil dan terarah. Jangan menambah fitur di luar butir. Ide tambahan masuk `00_Admin/bank_ide.md`.
5. Jalankan `npm run lint`, `npm run typecheck`, `npm test` sebelum commit. Semua harus hijau.
6. Commit per butir selesai, memakai Conventional Commits berbahasa Inggris pendek, misalnya `feat(plan): add active-days calculation (I1-03)`. Jangan menambah trailer atau atribusi Claude. Identitas Git milik Saida.
7. Perbarui dokumen yang terdampak: centang butir di ROADMAP, status TC di `test_case.md`, dan catatan keputusan kalau ada keputusan baru.
8. Push cabang dan buka **Pull Request**. **Berhenti di PR.** Saida menjalankan UAT di Telegram sungguhan dan menekan Merge sendiri. Jangan merge, jangan push ke `main`, jangan `git push --force`.

## Isi PR (wajib)

- Butir roadmap dan TC yang dikerjakan.
- Ringkasan perubahan dalam bahasa sederhana (Saida sedang belajar).
- Hasil `lint`, `typecheck`, `test`.
- Daftar langkah UAT untuk Saida (dari `00_Admin/uat/`), dan hal yang belum bisa diuji otomatis.
- Pertanyaan atau celah yang ditemukan.

## Larangan keras

- Jangan pernah menaruh token bot, kunci, atau isi `.env` di berkas, commit, log, PR, atau chat. Token hanya di `.env` (lokal) dan variabel lingkungan hosting.
- Jangan commit `.env`, `*.db`, cadangan database, atau data pengguna. Cek `git status` sebelum `git add` dan sebelum push.
- Jangan meminta Saida menempelkan token atau kata sandi di chat.
- Jangan membuat akun, membayar hosting, atau mengubah pengaturan repo (proteksi cabang, rahasia) sendiri. Itu langkah Saida; berikan petunjuk langkahnya.
- Jangan menghapus berkas proyek; pindahkan ke `99_Arsip/`.
- Jangan menambah dependensi besar tanpa alasan tertulis di PR.
- Jangan menjalankan perintah yang merusak riwayat Git (`reset --hard`, `push --force`, `rebase` pada cabang bersama).

## Standar kode

- Node.js 22, TypeScript (ESM), grammY, SQLite lewat `better-sqlite3`, server HTTP kecil (Hono), Vitest, ESLint, Prettier (K29).
- Struktur: bot di `01_Kode/bot/`, halaman struk di `01_Kode/web/`. Logika hitung berupa fungsi murni di berkas sendiri, tanpa akses Telegram atau database, supaya mudah diuji.
- Uang disimpan sebagai bilangan bulat rupiah. Tidak ada angka desimal untuk uang.
- Tanggal dihitung di zona waktu pengguna; waktu disimpan dalam UTC.
- Semua teks yang dilihat pengguna memakai "kamu" (K36) dan mengikuti gaya contoh di spesifikasi struk.
- Komentar kode seperlunya, nama fungsi dalam bahasa Inggris, teks pengguna dalam bahasa Indonesia dan dikumpulkan di satu berkas teks.
- Data pengguna minimal: tidak menyimpan nama atau username Telegram.

## Dokumentasi

- Dokumen proyek (PRD, roadmap, catatan keputusan, test case, UAT) ditulis dalam bahasa Indonesia, kalimat pendek.
- Diagram memakai Mermaid di `02_Desain/diagram/`; perbarui kalau alur berubah.
- Setiap iterasi selesai: isi "Catatan belajar" di ROADMAP bersama Saida jika diminta, dan pastikan README tetap akurat.

## Jika ragu

Tanyakan pada Saida dengan pertanyaan yang menyebut pilihan dan rekomendasimu. Lebih baik berhenti dan bertanya daripada membangun di atas tebakan.
