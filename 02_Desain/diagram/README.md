# Diagram — Chatbot Budgeting

Semua diagram memakai Mermaid sehingga tampil langsung di GitHub dan dapat diubah sebagai teks (K31). Versi 0.1, 17 Des 2026. Diagram mengikuti PRD v0.3; kalau berbeda, PRD yang benar dan diagram diperbaiki.

| Berkas | Isi | Jenis |
| ------ | --- | ----- |
| `01_use_case.md` | Siapa melakukan apa | Use case (flowchart) |
| `02_alur_setup.md` | Menyusun dan mengunci rencana | BPMN-lite (swimlane) |
| `03_alur_catat_harian.md` | Mencatat pengeluaran, termasuk Lainnya dan jatah habis | BPMN-lite (swimlane) |
| `04_alur_rekap_otomatis.md` | Rekap 23.00, mingguan, bulanan, potongan K34 | BPMN-lite (swimlane) |
| `05_alur_pemasukan_ubah_pos.md` | Pemasukan, ubah pos, hapus jatah | BPMN-lite (swimlane) |
| `06_state_siklus_bulan.md` | Status rencana sepanjang bulan | State |
| `07_er.md` | Struktur data | ER |
| `08_sequence_penjadwal.md` | Urutan kerja penjadwal dan tautan struk | Sequence |

Cara membaca "BPMN-lite": tiap lajur (subgraph) adalah pelaku, bentuk belah ketupat adalah keputusan, kotak adalah tugas, dan stadium (bulat panjang) adalah awal atau akhir. Ini bukan BPMN formal (K31).
