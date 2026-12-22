# Iterasi 0: langkah yang kamu kerjakan sendiri

Claude Code tidak boleh membuat akun, token, atau mengubah pengaturan repo untukmu (CLAUDE.md). Jadi bagian ini milikmu. Kerjakan urut. Perintah dijalankan di PowerShell atau terminal biasa, di folder `C:\Users\saida\projects\Chatbot Budgeting` kecuali disebut lain.

## A. Cek alat (sekali)

1. `node -v` harus 22 atau lebih baru. Kalau belum, pasang Node.js 22 LTS.
2. `git --version` dan `gh --version` harus ada. Kalau `gh` belum ada, pasang GitHub CLI.
3. Claude Code terpasang dan bisa dibuka dari folder proyek.
4. Docker Desktop tidak diperlukan sekarang (baru di Iterasi 7).

## B. Login GitHub (I0-01)

1. `gh auth login` → pilih GitHub.com, HTTPS, login lewat browser (akun `withsaida`).
2. `gh auth refresh -s project` supaya Claude Code nanti bisa membuat papan GitHub Projects.
3. Cek identitas Git: `git config user.name` dan `git config user.email`. Kalau kosong, isi dengan nama dan email GitHub-mu.

## C. Buat repo (I0-01)

1. `git status` → kalau "not a git repository", jalankan `git init -b main`.
2. Cek `.gitignore` berisi `.env`, `*.db`, `node_modules`, `dist`. Kalau ragu, minta Claude Code mengecek (lihat prompt).
3. `git add .` lalu `git status` → pastikan **tidak ada** `.env` atau berkas rahasia di daftar.
4. `git commit -m "chore: initial project docs"`
5. `gh repo create withsaida/chatbot-budgeting --private --source=. --remote=origin --push`
6. Buka repo di GitHub dan pastikan statusnya **Private**.
   - Catatan: repo ini kemudian dijadikan publik sejak 22 Des 2026 (K41). Langkah 5 dan 6 dibiarkan sebagai catatan sejarah.

## D. Buat dua bot di Telegram (I0-02)

1. Di Telegram, chat dengan `@BotFather`.
2. `/newbot` → nama bot dev (misalnya "Chatbot Budgeting Dev") dan username yang berakhiran `bot`. Catat tokennya **hanya di tempat aman milikmu**.
3. Ulangi untuk bot produksi (boleh ditunda sampai Iterasi 7).
4. **Jangan** menempelkan token di chat Claude, di GitHub, atau di berkas yang di-commit. Token hanya masuk ke berkas `.env` di komputermu (langkah F).
5. Bot produksi sudah ada (Mas Arta, `@Artakasbot`, K40). Bot dev dibuat terpisah supaya token produksi tidak dipakai saat mengembangkan.

## E. Jalankan prompt Iterasi 0

1. Buka Claude Code di folder proyek.
2. Tempel isi `I0_prompt.md`.
3. Tunggu sampai Claude Code membuka Pull Request dan berhenti.

## F. Isi token (setelah PR dibuka, di komputermu saja)

1. Di `01_Kode/bot/`: `Copy-Item .env.example .env` (PowerShell).
2. Buka `.env` dengan editor teks dan isi `BOT_TOKEN=` dengan token bot dev. Simpan. Jangan kirim isinya ke siapa pun.
3. `git status` → `.env` tidak boleh muncul.

## G. UAT dan Merge

1. Jalankan `uat/UAT_Iterasi_0.md`.
2. Kalau semua Lulus: di GitHub, buka PR → pastikan centang hijau (CI) → **Merge pull request** → **Delete branch**.
3. Lanjut ke `panduan_git.md` bagian "Setelah merge".

## H. Proteksi cabang (setelah CI pertama hijau)

Di GitHub: Settings → Branches → Add branch ruleset untuk `main`:
- Require a pull request before merging.
- Require status checks to pass (pilih check `ci`).
- Block force pushes.

Setelah ini `main` tidak bisa diubah langsung, termasuk oleh Claude Code (K30).
