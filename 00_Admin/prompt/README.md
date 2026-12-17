# Prompt untuk Claude Code

Cara pakai: buka Claude Code di folder proyek (folder `Chatbot Budgeting`), tempel isi prompt (bagian di antara garis `~~~`) ke Claude Code. `CLAUDE.md` di akar repo otomatis dibaca, jadi prompt cukup menyebut tugas.

| Berkas | Untuk |
| ------ | ----- |
| `00_template_iterasi.md` | Template untuk iterasi mana pun |
| `I0_langkah_saida.md` | Yang kamu kerjakan sendiri sebelum dan sesudah prompt Iterasi 0 |
| `I0_prompt.md` | Prompt Iterasi 0 |
| `I1_prompt.md` | Prompt Iterasi 1 |

Prompt untuk Iterasi 2 sampai 7 dibuat dari template saat iterasi sebelumnya selesai, supaya memakai kondisi repo yang sebenarnya.

Aturan umum: satu prompt satu cabang satu PR; Claude Code berhenti di PR; kamu UAT lalu Merge; setelah Merge lihat `panduan_git.md` di folder paling luar untuk membersihkan cabang.
