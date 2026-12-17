# Template prompt iterasi

Ganti bagian dalam kurung siku, lalu tempel ke Claude Code.

~~~
Kerjakan [ID BUTIR, contoh: I2-01 sampai I2-03] dari ROADMAP.

Baca dulu CLAUDE.md, aturan PRD yang disebut butir itu, TC terkait di 00_Admin/test_case.md (sebutkan: [TC-xxx sampai TC-yyy]), dan skrip UAT di 00_Admin/uat/ (kalau ada).

Langkah:
1. Pastikan di main yang bersih dan terbaru, lalu buat cabang [feat/Ix-yy-nama-singkat].
2. Tulis tes dari TC (gagal dulu), lalu kodenya sampai lulus. Hanya kerjakan butir ini, tidak lebih.
3. Jalankan lint, typecheck, dan test sampai hijau.
4. Commit per butir dengan Conventional Commits. Perbarui ROADMAP, status TC, dan catatan keputusan kalau perlu.
5. Push cabang dan buka Pull Request sesuai format di CLAUDE.md. Berhenti di PR. Jangan merge.

Kalau ada celah atau pertentangan di dokumen, berhenti dan tanyakan dulu. Di akhir, beri tahu saya langkah UAT yang harus saya jalankan.
~~~
