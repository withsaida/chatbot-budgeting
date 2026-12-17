# Prompt Iterasi 0

Jalankan setelah langkah A sampai D di `I0_langkah_saida.md` selesai (repo sudah ada di GitHub).

~~~
Kerjakan Iterasi 0 yang tersisa dari ROADMAP: I0-03, I0-04, dan I0-06. (I0-01 dan I0-02 saya kerjakan sendiri; I0-05, I0-07, I0-08 sudah ada di repo.)

Baca dulu CLAUDE.md, 00_Admin/PRD.md (bagian Teknologi, Struktur folder, Cara kerja proyek), 00_Admin/ROADMAP.md Iterasi 0, dan catatan_keputusan.md K29 sampai K32.

Langkah:
1. Pastikan di main yang bersih dan terbaru. Buat cabang chore/I0-03-scaffold.
2. Cek .gitignore: harus mengabaikan .env, *.db, node_modules, dist, dan berkas log. Tambahkan yang kurang.
3. I0-03: buat proyek Node.js 22 + TypeScript (ESM) di 01_Kode/bot/ dengan grammY, better-sqlite3 (belum dipakai, cukup terpasang), Hono (belum dipakai), Vitest, ESLint, dan Prettier.
   - package.json dengan skrip: dev, build, start, lint, typecheck, test.
   - tsconfig ketat (strict).
   - src/index.ts: bot long polling yang membalas /start dengan teks singkat "Halo, ini Chatbot Budgeting (versi pengembangan)". Token dibaca dari BOT_TOKEN di .env; kalau kosong, keluar dengan pesan jelas tanpa mencetak token.
   - .env.example berisi BOT_TOKEN= (kosong) dan keterangan satu baris.
   - Satu fungsi murni kecil di src/lib/ beserta tesnya di Vitest, hanya sebagai bukti rantai tes jalan (misalnya format Rupiah dari angka, TC terkait ada di test_case.md kalau cocok).
   - Pin Node dengan engines di package.json dan berkas .nvmrc berisi 22.
4. I0-06: buat .github/workflows/ci.yml yang berjalan pada pull_request dan push ke main: setup Node 22, npm ci, lint, typecheck, test di 01_Kode/bot. Nama job: ci. Jangan memasang rahasia apa pun di workflow.
5. I0-04: pakai gh (saya sudah login) untuk membuat labels iterasi, GitHub Issues untuk setiap butir Iterasi 1 (I1-01 sampai I1-10, judul memuat ID dan ringkasan, isi merujuk ke PRD), dan papan GitHub Projects "Chatbot Budgeting" dengan kolom Todo, In Progress, Done berisi issue itu. Kalau gh gagal karena izin, berhenti dan beri tahu saya perintah yang perlu saya jalankan.
6. Perbarui README.md (cara menjalankan di komputer sendiri tanpa menyebut token) dan centang butir di ROADMAP setelah terbukti.
7. Jalankan lint, typecheck, test sampai hijau. Commit per butir (Conventional Commits). Push cabang dan buka Pull Request sesuai format di CLAUDE.md. Berhenti di PR.

Larangan: jangan membuat file .env berisi token, jangan meminta token di chat, jangan mengubah pengaturan proteksi cabang (itu langkah saya, bagian H), jangan merge.

Di akhir beri tahu saya langkah UAT dari 00_Admin/uat/UAT_Iterasi_0.md dan apa yang perlu saya lakukan di langkah F dan H di I0_langkah_saida.md.
~~~
