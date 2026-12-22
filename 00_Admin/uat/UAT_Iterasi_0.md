# UAT Iterasi 0: bot hidup di komputer sendiri

Versi 0.1 · 17 Des 2026. Dijalankan Saida setelah PR Iterasi 0 dibuka.

| ID | Skenario | Butir |
| -- | -------- | ----- |
| U0-01 | Repo publik sejak 22 Des 2026 dan terhubung | I0-01 |
| U0-02 | Token aman | I0-02 |
| U0-03 | Bot membalas /start | I0-03 |
| U0-04 | Papan dan issue Iterasi 1 | I0-04 |
| U0-05 | CI menolak perubahan yang rusak | I0-06 |

## U0-01 Repo publik sejak 22 Des 2026 dan terhubung
- **When** kamu membuka `github.com/withsaida/chatbot-budgeting`.
- **Then** tertulis Public dan commit awal ada.

## U0-02 Token aman
- **When** kamu menjalankan `git status` di folder proyek setelah mengisi `.env`.
- **Then** `.env` tidak muncul. Di GitHub, cari kata `BOT_TOKEN` di repo: yang muncul hanya `.env.example` (tanpa nilai).

## U0-03 Bot membalas /start
- **Given** `.env` berisi token bot dev.
- **When** di `01_Kode/bot` kamu menjalankan `npm install` lalu `npm run dev`, dan mengirim `/start` ke bot dev di Telegram.
- **Then** bot membalas "Halo, ini Chatbot Budgeting (versi pengembangan)". `npm test` lulus.

## U0-04 Papan dan issue Iterasi 1
- **When** kamu membuka tab Projects dan Issues di repo.
- **Then** ada papan dengan kolom Todo, In Progress, Done dan 10 issue I1-01 sampai I1-10.

## U0-05 CI menolak perubahan yang rusak
- **When** di PR, centang CI hijau tampil; (opsional) buat cabang uji dengan satu tes yang sengaja gagal dan buka PR.
- **Then** PR uji menampilkan CI merah dan setelah proteksi cabang aktif tombol Merge tidak bisa ditekan. Hapus cabang uji setelahnya.

## Hasil

| ID | Lulus / Gagal | Catatan |
| -- | ------------- | ------- |
| U0-01 | | |
| U0-02 | | |
| U0-03 | | |
| U0-04 | | |
| U0-05 | | |
