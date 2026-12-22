# PRD — Chatbot Budgeting (Bot Telegram Pencatat Pengeluaran)

17 Des 2026 · Versi 0.3 (**disetujui pemilik 17 Des 2026**; K19 terbuka, kode dan repo boleh dimulai)

## Ringkasan dan tujuan

Chatbot Budgeting adalah bot Telegram untuk mencatat pengeluaran harian terhadap rencana uang bulanan. Pengguna memasukkan saldo awal bulan, menyusun pos pengeluaran dalam tiga kategori (Pokok, Sekunder, Tabungan) seperti di proyek **Monthly Budgeting**, lalu mencatat pengeluaran sepanjang bulan. Bot menghitung total dan persentase, mengirim rekap harian jam 23.00 dan rekap mingguan tiap Minggu malam, memberi tahu kalau pengeluaran melewati batas, dan menyajikan semua laporan sebagai **struk belanja** (gambar PNG yang bisa diunduh).

Proyek ini adalah kelanjutan Monthly Budgeting. Di sana "tracking pengeluaran harian real-time" sempat dicoret karena terlalu jauh (K4 Monthly Budgeting); sekarang dikerjakan sebagai proyek tersendiri.

Tujuan:

- Melatih logika pemrograman dan membangun bot yang berjalan terus (penjadwal, database, gambar).
- Membiasakan alur kerja GitHub (repo, branch, commit, issue, deploy).
- Menambah isi portofolio.
- Dipakai sendiri, dan boleh dipakai orang lain.

Bukan tujuan: produk komersial, aplikasi besar, atau menyimpan data keuangan orang dalam jangka panjang.

- **Nama kerja:** Chatbot Budgeting (bot produksi di Telegram bernama Mas Arta, `@Artakasbot`, lihat K40).
- **Pengguna:** pemilik proyek dan siapa pun yang menemukan bot (multi-user, K15).
- **Hasil akhir:** bot yang berjalan 24 jam, repo GitHub yang rapi, dan README yang layak untuk portofolio.

## Alur pengguna (grand flow)

1. Pengguna membuka bot dan menekan `/start`. Bot menjelaskan fungsinya, data yang disimpan, dan masa simpan 3 bulan.
2. `/setup`: pengguna memasukkan **saldo awal** (budget awal bulan). Bulan yang dipakai adalah bulan berjalan, dihitung dari hari ini.
3. Pengguna menyusun **pos** dalam tiga kategori lewat tombol dan teks satu baris, misalnya `makan 20rb/hari pokok` atau `gym 50rb x4 sekunder` (K32). Pos **Buffer** sudah ada otomatis di Sekunder.
4. Bot memeriksa alokasi terhadap saldo awal. Kalau **lebih**, bot menolak mengunci dan menandai pos yang bisa dikurangi. Kalau **kurang**, bot menampilkan pop-up "dana sebesar Rp X belum dialokasikan".
5. Pengguna **mengunci** rencana. Saldo awal terkunci. Bot mengingatkan: "silakan langsung sisihkan uang tabungan kamu ke celengan/rekening tabungan" dan mengirim struk rencana.
6. Sepanjang bulan pengguna **mencatat pengeluaran** dengan satu pesan, misalnya `makan 25000`. Pengeluaran di luar pos masuk ke **Lainnya** dengan catatan wajib (misalnya "sawer streamer") dan diambil dari Buffer.
7. Jam **23.00** (waktu lokal pengguna) bot mengirim **rekap harian** berbentuk struk, lengkap dengan catatan "di atas batas" atau "di batas aman".
8. Tiap **Minggu malam** bot mengirim **rekap mingguan**: total pekan, hemat atau lewat, jatah pos "per kali", Buffer (bila terpakai), dan saldo tersisa. Di akhir bulan bot juga mengirim **rekap bulanan** (bisa dipanggil kapan saja lewat `/bulan`).
9. Kalau ada pemasukan di tengah bulan, pengguna mencatat `/masuk`. Pos boleh diubah kapan saja lewat `/ubah`, asalkan saldo awal tetap.
10. Pengguna bisa melihat riwayat lewat `/riwayat`: memilih salah satu bulan dalam jendela 3 bulan menampilkan struk bulanan bulan itu (K33). Data pengguna otomatis dihapus dengan jendela 3 bulan (K15).

## Contoh gambaran struk

Acuan bentuk ada di `02_Desain/referensi/struk-web.png` (hasil unduhan Monthly Budgeting) dan spesifikasi lengkap tiga jenis struk ada di `02_Desain/spesifikasi_struk.md`. Contoh singkat struk harian (angka ilustrasi). Persentase tidak tampil karena hanya satu kategori punya pengeluaran di luar jatah (butir 16); baris Buffer tampil karena Makan lewat (butir 21). Empat jenis struk (rencana, harian, mingguan, bulanan) ada di spesifikasi:

```
           [ HARIAN ]
          REKAP HARIAN
     Rabu, 16 Desember 2026
================================
POKOK                  Rp 25.000
  Makan                Rp 25.000
    batas Rp 20.000  LEWAT 5.000

SEKUNDER               Rp 50.000
  Gym (jatah)          Rp 50.000
    jatah 1 dari 4 kali
    Rp 50.000 dari Rp 200.000

--------------------------------
BUFFER           sisa Rp 200.000

TOTAL HARI INI         Rp 75.000
================================
Di atas batas: Makan (+5.000).
Mohon sesuaikan pengeluaran di
hari berikutnya.
```

## Cara kerja proyek

Metodologi: **Agile solo ala Kanban**, versi ringan, sama seperti Monthly Budgeting (K17), dengan alur kerja otomatis oleh Claude Code dan gerbang manusia yang jelas (K30).

- Pekerjaan dipecah jadi iterasi kecil (Iterasi 0 sampai 7, Iterasi 8 opsional, lalu v2.0).
- Satu tugas = satu GitHub Issue = satu cabang = satu PR kecil, cukup kecil untuk selesai dalam 1 sampai 2 jam.
- Papan GitHub Projects: Todo, In Progress, Done.
- Tes dulu, baru kode, khusus untuk logika hitung dan struk (K31). Test case `TC-xx` ada di `00_Admin/test_case.md`.
- CI GitHub Actions (lint, tipe, tes) wajib hijau; `main` dilindungi dan tidak boleh di-push langsung.
- **Claude Code berhenti di PR.** Pemilik menjalankan UAT di Telegram sungguhan lalu menekan Merge sendiri. Kelonggaran auto-merge baru dipertimbangkan setelah 2 sampai 3 iterasi.
- Commit tiap satu butir roadmap selesai (Conventional Commits); push tiap iterasi selesai dan di akhir sesi.
- Tiap iterasi punya kriteria "selesai kalau" dan skrip UAT yang ditulis **sebelum** mulai.
- Tidak ada tenggat keras.
- Dokumen disusun lebih dulu; kode dimulai setelah PRD disetujui (K19; disetujui 17 Des 2026).

Pembagian peran:

| Pelaku | Tugas |
| ------ | ----- |
| Saida (pemilik) | Membuat repo dan token bot, `gh auth login`, akun hosting, UAT, menekan Merge |
| Claude Code | Cabang, tes, kode, commit, push cabang, membuka PR dengan ringkasan dan bukti |
| GitHub Actions | Menjalankan lint, tipe, dan tes tiap PR |

Mock interaktif internal (satu halaman HTML) dibuat lebih dulu sebagai bahan menyusun versi PRD ini (K28). Mock bukan kode bot; angka contohnya dipakai ulang sebagai test case.

## Struktur folder

Folder proyek ini sekaligus akar repo GitHub, dengan penomoran yang sama seperti Monthly Budgeting.

```
Chatbot Budgeting/
├── README.md          (gambaran singkat proyek)
├── CLAUDE.md          (aturan kerja untuk Claude Code)
├── .gitignore         (termasuk .env dan database; token tidak boleh masuk repo)
├── .github/workflows/ (CI: lint, tipe, tes; dibuat di Iterasi 0)
├── 00_Admin/          PRD, roadmap, catatan keputusan, bank ide, test_case.md
│   ├── prompt/        prompt untuk Claude Code (template dan per iterasi)
│   └── uat/           skrip UAT per iterasi
├── 01_Kode/           bot (Node.js + TypeScript) dan halaman web struk
│   ├── bot/           bot, server HTTP kecil, tes
│   └── web/           halaman cetak struk (GitHub Pages)
├── 02_Desain/         spesifikasi struk, diagram, mock
│   ├── diagram/       diagram Mermaid (use case, proses, state, ER, sequence)
│   ├── mockup/        salinan mock interaktif
│   └── referensi/     struk-web.png (acuan tampilan)
└── 99_Arsip/          berkas yang tidak terpakai lagi
```

Aturan: berkas yang sudah tidak dipakai tidak dihapus, tapi dipindah ke `99_Arsip`. Folder tidak ditambah kecuali ada kebutuhan nyata, dan penambahannya dicatat di catatan keputusan (K18).

## Ruang lingkup

**Masuk (v1):**

- Pengguna banyak, data terpisah per akun Telegram (chat pribadi saja).
- Saldo awal, pos dalam tiga kategori (Pokok, Sekunder, Tabungan), satuan "tiap hari" atau "per kali" (jatah), pos Buffer otomatis.
- Validasi alokasi terhadap saldo awal, pop-up dana belum dialokasikan, kunci rencana.
- Pencatatan pengeluaran lewat satu pesan, dengan tombol pilih pos kalau ambigu, pos **Lainnya** (di luar pos, catatan wajib, diambil dari Buffer), dan `/undo`.
- Penyusunan pos lewat tombol dan teks satu baris (K32).
- Total, persentase kategori (di luar jatah, K20), batas harian per pos, jatah bulanan pos "per kali" yang langsung mengambil dari Buffer saat habis (K21).
- Rekap harian 23.00, rekap mingguan Minggu malam, rekap pekan terpotong, dan struk bulanan di akhir bulan (juga lewat `/bulan`).
- Pesan hemat atau lewat mingguan, pemotongan Buffer untuk kelebihan pos tiap hari.
- Pemasukan di tengah bulan, ubah pos setelah dikunci.
- Semua laporan berupa struk PNG yang bisa diunduh, dengan label dan judul yang berbeda per jenis (rencana, harian, mingguan, bulanan).
- Zona waktu per pengguna (WIB, WITA, WIT; default WIB).
- Retensi data 3 bulan bergulir, perintah hapus data, dan `/riwayat` untuk melihat struk bulanan bulan-bulan yang masih tersimpan.
- Deploy supaya bot hidup 24 jam.

**Ide yang belum dijadwalkan:** lihat `bank_ide.md`.

**Tidak masuk (v1):**

- Login atau akun di luar Telegram, dasbor web.
- Membaca foto struk belanja (OCR).
- Grup chat, WhatsApp.
- Kategori di luar tiga kategori yang dikunci.
- Riwayat per hari atau per pekan (riwayat hanya struk bulanan, K33).
- Form berdropdown (Mini App): menjadi Iterasi 8 opsional (K32).
- Sinkronisasi dengan web Monthly Budgeting.
- Bahasa selain Indonesia.

## Aturan hitung

Kesepakatan dari pembahasan grand idea (16 Des 2026), diperbarui 17 Des 2026 setelah mock interaktif. Angka contoh memakai Desember 2026 (31 hari).

1. **Rencana.** Satu pengguna punya paling banyak satu rencana per bulan: saldo awal, tanggal mulai, daftar pos, status (draf atau terkunci).
2. **Hari aktif.** Dihitung dari tanggal mulai sampai akhir bulan. Mulai tanggal 1 Desember = 31 hari; mulai 17 Desember = 15 hari.
3. **Total pos.** Satuan tiap hari: nominal x hari aktif. Satuan per kali: nominal x jumlah kali. Contoh: Makan Rp 20.000 tiap hari = Rp 620.000 (31 hari) atau Rp 300.000 (15 hari); Gym Rp 50.000 per kali x 4 = Rp 200.000.
4. **Total alokasi** = jumlah total semua pos, termasuk Tabungan dan Buffer.
5. **Dana belum dialokasikan** = saldo awal + total pemasukan - total alokasi.
6. **Mengunci rencana.** Total alokasi harus kurang dari atau sama dengan saldo awal. Kalau lebih, bot menolak, menampilkan "kurang Rp X", dan menampilkan daftar pos dari nominal terbesar (Sekunder lebih dulu karena paling lentur) dengan tombol Ubah. Bot tidak mengubah angka sendiri. Contoh: saldo Rp 1.750.000 dengan alokasi Rp 2.500.000 ditolak, kurang Rp 750.000. Kalau alokasi kurang dari saldo, muncul pop-up "Dana sebesar Rp X belum dialokasikan" dan rencana tetap boleh dikunci.
7. **Saldo tersedia** = saldo awal + pemasukan - total pos kategori Tabungan. Tabungan dianggap **pemisahan saldo**, bukan pengeluaran harian (K9).
8. **Pos Tabungan tidak menerima catatan pengeluaran harian.** Tidak muncul di tombol pilih pos, supaya tidak terhitung dua kali.
9. **Saldo tersisa** = saldo awal + pemasukan - total pos Tabungan - total pengeluaran tercatat (Pokok dan Sekunder).
10. **Batas harian** hanya ada untuk pos satuan tiap hari, nilainya nominal pos. Pos dinilai **lewat** kalau jumlah catatan pos itu pada satu hari lebih dari nominal. Contoh: Makan Rp 20.000, dicatat Rp 10.000 lalu Rp 15.000 = Rp 25.000, lewat Rp 5.000.
11. **Pesan harian.** Kalau ada pos tiap hari yang lewat, bot menyebut penyebabnya: "Di atas batas: Makan (+5.000). Mohon sesuaikan pengeluaran di hari berikutnya." Kalau tidak ada: "Pengeluaran kamu di batas aman." Kejadian jatah habis (butir 13) tidak mengubah kalimat ini (K22).
12. **Sisa harian tidak dibawa ke hari berikutnya** (K7).
13. **Jatah pos per kali.** Kuota = nominal x jumlah kali (dalam rupiah). Terpakai = jumlah rupiah semua catatan pos itu dalam bulan. Keterangan kali = jumlah catatan. Rekap menampilkan "jatah N dari M kali" dan "Rp X dari Rp Y". Contoh: Gym 4 x Rp 50.000, sudah 2 catatan Rp 100.000 = "jatah 2 dari 4 kali, Rp 100.000 dari Rp 200.000". **Jatah habis:** catatan yang membuat kumulatif melebihi kuota langsung mengambil selisihnya dari Buffer, dan bot menulis "Jatah Gym sudah habis, dana Rp 50.000 diambil dari Buffer" (K21). Contoh: Gym ke-5 (Rp 50.000) pada jatah 4 kali mengurangi Buffer Rp 50.000.
14. **Hemat mingguan** (Senin sampai Minggu), hanya dari pos tiap hari: batas pekan = jumlah (nominal x hari aktif dalam pekan itu), aktual = jumlah catatan pos tiap hari pada pekan itu, hemat = batas - aktual. Hari boros dan hari hemat saling menutup hanya di tingkat pekan. Hemat positif: "Selamat, minggu ini kamu hemat Rp X." Negatif: "Minggu ini lewat Rp X." Contoh: Makan batas 7 x Rp 20.000 = Rp 140.000, dicatat Rp 120.000, hemat Rp 20.000.
15. **Buffer** adalah pos sistem di kategori Sekunder (menggabungkan "Lainnya" dan cadangan, K11), tidak bisa dihapus atau diganti nama, nominal boleh Rp 0. Buffer menanggung tiga hal: pengeluaran **Lainnya** (butir 22), kelebihan jatah per kali (butir 13, langsung), dan kelebihan pekan pos tiap hari (hasil negatif butir 14, dipotong saat rekap mingguan; K23). Pemotongan adalah pembukuan: saldo tersisa selalu dihitung dari pengeluaran sebenarnya (butir 9), jadi tidak berkurang dua kali. Kalau Buffer tidak cukup, kekurangannya dipotongkan ke pos Sekunder pekan berikutnya (butir 24, K34); Lainnya tidak punya batas sendiri (K35).
16. **Persentase** dihitung hanya dari pengeluaran **di luar jatah per kali** (pos tiap hari dan pengeluaran Lainnya), per kategori Pokok dan Sekunder, memakai pembagian "sisa terbesar" (jumlah selalu 100%, seperti `bagiPersen` di Monthly Budgeting). Persentase hanya tampil kalau minimal dua kategori punya pengeluaran seperti itu; selain itu disembunyikan (K20). Struk rencana tetap menampilkan komposisi alokasi (pokok, sekunder, tabungan).
17. **Pemasukan.** `/masuk` menambah dana belum dialokasikan (butir 5). Saldo awal tidak berubah (K12).
18. **Hari** mengikuti tanggal di zona waktu pengguna. Catatan setelah rekap 23.00 tetap masuk hari itu dan ikut rekap mingguan; bot memberi tahu bahwa rekap harian sudah terkirim (K38).
19. **Ubah pos setelah dikunci.** Perubahan nominal atau satuan berlaku mulai hari ini; hari yang sudah lewat tetap memakai nilai lama. **Hapus jatah** pos per kali berlaku mulai hari ini, tidak boleh di bawah jumlah jatah yang sudah dipakai, kuota turun sebesar nilai satu jatah dan dananya kembali ke dana belum dialokasikan (K39). Total alokasi tidak boleh melebihi saldo awal + pemasukan.
20. **Pembulatan dan angka.** Nominal bilangan bulat, maksimal 12 digit. Input boleh `25000`, `25.000`, `25rb`, `25k`, `1jt`, `2,5jt`, `2.5jt`, `25 rb`, `Rp 25000` (K42).
21. **Tampilan Buffer di struk.** Baris "BUFFER sisa Rp X" tampil hanya kalau ada pos yang lewat atau Buffer terpakai pada periode itu. Catatan tiga baris tentang "dihitung di rekap Minggu" tidak ada (K22).
22. **Lainnya.** Pengeluaran yang tidak cocok dengan pos mana pun dicatat ke Buffer sebagai "Lainnya" dengan **catatan wajib** (beli apa; teks pesan asal terisi otomatis). Di struk tampil baris Lainnya, catatannya, dan "diambil dari Buffer" (K24).
23. **Jenis struk.** Rencana, harian, mingguan, bulanan, masing-masing dengan label berwarna dan judul berbeda; nama berkas `YYYY-MM-DD_jenis.png` (K26). Struk bulanan (akhir bulan dan `/bulan`) memuat saldo awal, pemasukan, tabungan, rincian pos (batas dan hemat atau lewat), pemakaian Buffer, total pengeluaran, hemat atau lewat harian, dan saldo akhir. Struk rencana menampilkan pemasukan sebagai baris tersendiri, Buffer berlabel "dana cadangan", dan pos per kali ditulis "jatah N kali @ Rp X" (K27).
24. **Kekurangan Buffer memotong Sekunder (K34).** Kekurangan = jumlah kelebihan pekan yang tidak tertutup Buffer (butir 13, 14, 22). Tiap pos Sekunder punya **urutan korban** (bawaan: dari pos paling bawah; Buffer tidak ikut), diatur di form pos dan lewat `/ubah`. Di rekap Minggu bot mengusulkan potongan berurutan sampai kekurangan tertutup, dan pemilik menekan [Setuju] atau [Ganti pos]. Potongan berlaku mulai Senin berikutnya dan tidak melebihi sisa alokasi pos itu. Pos tiap hari dipotong per rupiah (batas harian turun, dibagi rata ke hari tersisa). Pos per kali dipotong per satu jatah utuh; kalau nilai satu jatah melebihi kekurangan, selisihnya dikembalikan ke Buffer. Pokok dan Tabungan tidak dipotong. Kalau seluruh Sekunder tidak cukup, sisanya mengurangi saldo tersisa dengan peringatan "Sekunder tidak cukup, kekurangan Rp X mengurangi saldo tersisa". Rekap Minggu menampilkan "Pekan depan: Jajan -Rp 35.000" atau "Pekan depan: Gym -1 jatah (Rp 50.000), Rp 15.000 kembali ke Buffer".

## Perintah bot

| Perintah | Fungsi |
| -------- | ------ |
| `/start` | Perkenalan, data yang disimpan, masa simpan 3 bulan |
| `/setup` | Saldo awal dan penyusunan pos, lalu kunci rencana |
| `/pos` | Daftar pos beserta total per kategori |
| (teks bebas) | `makan 25000` langsung tercatat; nama pos tidak dikenal memunculkan tombol, termasuk **Lainnya** |
| `/hari` | Struk pengeluaran hari ini |
| `/minggu` | Struk pekan berjalan |
| `/bulan` | Struk bulan berjalan |
| `/riwayat` | Pilih bulan dalam jendela 3 bulan, lalu lihat struk bulanannya (K33) |
| `/struk` | Struk rencana bulan ini |
| `/masuk` | Catat pemasukan di tengah bulan |
| `/ubah` | Ubah pos setelah dikunci |
| `/undo` | Pilih catatan hari ini, lalu ubah nominal atau hapus (K43) |
| `/zona` | Lihat atau ganti zona waktu |
| `/hapus_data` | Hapus semua data pengguna (dengan konfirmasi) |
| `/bantuan` | Daftar perintah |

## Kebutuhan

Setiap kebutuhan punya bukti selesai yang bisa dicek.

### Iterasi 0: Kerangka, repo, bot hidup di komputer sendiri

| ID    | Yang harus bisa | Bukti selesai |
| ----- | --------------- | ------------- |
| I0-01 | Repo GitHub dibuat (publik sejak 22 Des 2026) dan terhubung dengan folder lokal | Repo ada, commit pertama masuk |
| I0-02 | Bot dibuat lewat BotFather; token disimpan di `.env`, tidak masuk repo | `.env` tidak muncul di `git status`; token tidak ada di riwayat commit |
| I0-03 | Proyek Node.js + TypeScript dengan grammY dan Vitest berjalan di komputer sendiri | `npm run dev` menjalankan bot yang membalas `/start`; `npm test` berjalan |
| I0-04 | Papan GitHub Projects dan Issue Iterasi 1 dibuat | Papan dan daftar issue ada |
| I0-05 | `CLAUDE.md` (aturan kerja Claude Code), template prompt iterasi, dan prompt Iterasi 0 dan 1 | Berkas ada di repo dan `00_Admin/prompt/`; Claude Code mengikuti aturannya tanpa dijelaskan ulang |
| I0-06 | CI GitHub Actions (lint, tipe, tes) dan perlindungan `main` | PR dengan tes gagal tidak bisa di-merge; push langsung ke `main` ditolak |
| I0-07 | Diagram Mermaid awal di `02_Desain/diagram/`: use case, empat proses BPMN-lite (setup, catat harian, rekap otomatis, pemasukan dan ubah pos), state siklus bulan, ER, sequence penjadwal | Diagram tampil di GitHub dan cocok dengan aturan hitung |
| I0-08 | `00_Admin/test_case.md` dengan TC awal (aturan hitung dan struk) dan skrip UAT Iterasi 1 | Tiap TC menyebut butir aturan hitung dan ID roadmap; skrip UAT Iterasi 1 ada di `00_Admin/uat/` |

### Iterasi 1: Menyusun rencana bulan

| ID    | Yang harus bisa | Bukti selesai |
| ----- | --------------- | ------------- |
| I1-01 | Pengguna baru dibuat otomatis saat `/start`; semua data terikat ke chat pengguna; chat grup diabaikan | Dua akun Telegram berbeda tidak saling melihat data |
| I1-02 | Zona waktu: default WIB, bisa diganti WITA atau WIT lewat `/zona` | `/zona` menampilkan zona aktif dan perubahan tersimpan |
| I1-03 | `/setup`: saldo awal (menerima `2500000`, `2.500.000`, `2,5jt`) dan tanggal mulai hari ini; jumlah hari aktif ditampilkan | Mulai 17 Des 2026 menampilkan 15 hari |
| I1-04 | Tambah pos lewat tombol (kategori, satuan) dan teks satu baris (`makan 20rb/hari pokok`, `gym 50rb x4 sekunder`): nama, kategori, nominal, satuan, jumlah kali | `makan 20rb/hari pokok` langsung membuat pos Pokok Rp 20.000 tiap hari; kategori yang tidak disebut ditanyakan lewat tombol |
| I1-05 | Ubah nominal atau jumlah kali dan hapus pos (dengan konfirmasi); menolak nama kembar (huruf besar atau kecil dianggap sama); pos Buffer otomatis ada di Sekunder dan tidak bisa dihapus atau diganti nama | Menambah "makan" setelah "Makan" ditolak "Nama pos sudah ada"; Buffer tidak punya tombol hapus |
| I1-06 | Total pos, total per kategori, total alokasi, persentase kategori (jumlah 100%) | Makan Rp 20.000 tiap hari: 620.000 (mulai tgl 1) dan 300.000 (mulai tgl 17); angka [1.550.000, 510.000, 500.000] menghasilkan 61%, 20%, 19% |
| I1-07 | Kalau alokasi lebih dari saldo awal, kunci ditolak dengan "kurang Rp X" dan daftar pos (Sekunder lebih dulu, nominal terbesar) dengan tombol Ubah | Saldo 1.750.000 dengan alokasi 2.500.000 menampilkan kurang 750.000 dan tidak bisa dikunci |
| I1-08 | Kalau alokasi kurang dari saldo, muncul pop-up "Dana sebesar Rp X belum dialokasikan" dengan tombol Jadikan Buffer, Tambah ke pos, Biarkan | Saldo 2.500.000 dengan alokasi 1.750.000 menampilkan Rp 750.000 |
| I1-09 | Kunci rencana: saldo awal terkunci; bot mengirim "silakan langsung sisihkan Rp X ke celengan/rekening tabungan" dengan tombol "Sudah kusisihkan"; pesan ini tidak muncul kalau tidak ada pos Tabungan | Setelah kunci, saldo awal tidak bisa diubah dan pesan tabungan muncul |
| I1-10 | Urutan korban pos Sekunder: bawaan dari pos paling bawah, bisa diatur di form pos dan lewat `/ubah`; Buffer tidak masuk urutan | Mengubah urutan Gym ke paling atas membuat Gym dipotong lebih dulu pada pembuktian I4-09 |

### Iterasi 2: Mencatat pengeluaran

| ID    | Yang harus bisa | Bukti selesai |
| ----- | --------------- | ------------- |
| I2-01 | Catat lewat teks bebas (`makan 25000`, `makan 25rb`, `25.000 makan`); balasan menyebut pos dan total pos hari itu terhadap batas | `makan 10000` lalu `makan 15000` membalas total hari ini 25.000 dari batas 20.000 |
| I2-02 | Pos tidak dikenali atau ambigu memunculkan tombol pilih pos; pilihan terakhir **Lainnya (di luar pos)**; pos Tabungan tidak ditawarkan | `kopi 15000` tanpa pos Kopi menampilkan tombol; memilih Lainnya membuka permintaan catatan |
| I2-03 | Nominal tidak valid ditolak dengan pesan jelas (nol, negatif, lebih dari 12 digit, tidak ada angka) | `makan 0` dan `makan 9999999999999` ditolak |
| I2-04 | `/hari` menampilkan catatan hari ini dengan total per pos dan per kategori (teks dulu) | Total sama dengan jumlah catatan |
| I2-05 | `/undo` menampilkan catatan hari ini sebagai tombol (terbaru paling atas); catatan yang dipilih bisa diubah nominalnya atau dihapus dengan konfirmasi (K43) | Menghapus satu catatan mengurangi total sebesar itu; mengubah nominal mengubah total; catatan hari sebelumnya tidak bisa dipilih |
| I2-06 | Catatan disimpan menurut tanggal lokal pengguna | Catatan 23.30 WIB tetap masuk hari itu |
| I2-07 | Lainnya: pengeluaran di luar pos dicatat dari Buffer dengan catatan wajib; teks asal terisi otomatis sebagai catatan; `lainnya 25000` atau `buffer 25000` langsung meminta catatan | `sawer streamer 25000` lalu Lainnya mencatat Rp 25.000 dengan catatan "sawer streamer"; sisa Buffer berkurang 25.000; catatan kosong ditolak |

### Iterasi 3: Struk PNG

| ID    | Yang harus bisa | Bukti selesai |
| ----- | --------------- | ------------- |
| I3-01 | Halaman web cetak struk (GitHub Pages, dasar: halaman cetak struk Monthly Budgeting) menggambar struk dengan lebar 680 px (hasil unduhan), font IBM Plex Mono, garis ganda dan putus-putus, mengikuti `02_Desain/referensi/struk-web.png` | Struk rencana dari data contoh Desember tampak sama dengan gambar acuan (dibandingkan berdampingan) |
| I3-02 | Struk rencana dikirim otomatis setelah kunci dan lewat `/struk` sebagai **tautan berkode berkedaluwarsa** (K37) plus ringkasan teks di chat; halaman menyediakan tombol unduh PNG | Tautan terbuka di HP dan laptop; PNG terunduh; ringkasan teks muncul di chat |
| I3-03 | Struk harian mengikuti `spesifikasi_struk.md` (dipakai `/hari`) | Struk menampilkan pos, batas, penanda LEWAT atau AMAN |
| I3-04 | Struk mingguan mengikuti `spesifikasi_struk.md` (dipakai `/minggu`) | Struk menampilkan hemat atau lewat, jatah, Buffer, saldo tersisa |
| I3-05 | Banyak pos tidak merusak tampilan: kertas memanjang otomatis, nama panjang dipotong | Struk dengan 30 pos tetap rapi |
| I3-06 | Struk bulanan (otomatis di akhir bulan dan lewat `/bulan`) sesuai `spesifikasi_struk.md` | Struk menampilkan saldo awal, rincian pos, Buffer, total pengeluaran, hemat atau lewat harian, saldo akhir |
| I3-07 | Label jenis (RENCANA, HARIAN, MINGGUAN, BULANAN) dan nama berkas unduhan `YYYY-MM-DD_jenis.png` | Keempat struk punya label berbeda dan berkas unduhannya berurutan rapi |
| I3-08 | Bot menyajikan data struk lewat server HTTP kecil; kode acak dengan masa berlaku (bawaan 7 hari), sekali terbit per struk; halaman tidak menerima data di URL | Kode asal-asalan ditolak; kode kedaluwarsa ditolak; data tidak pernah muncul di tautan |

### Iterasi 4: Rekap otomatis dan peringatan

| ID    | Yang harus bisa | Bukti selesai |
| ----- | --------------- | ------------- |
| I4-01 | Penjadwal memeriksa tiap menit pengguna yang jam lokalnya sudah 23.00 dan belum menerima rekap hari itu; kirim sekali; kalau bot mati lalu hidup lagi di hari yang sama, rekap yang terlewat tetap dikirim | Uji dengan jam simulasi; restart di tengah tidak mengirim dobel |
| I4-02 | Rekap harian: struk harian; penutup menyebut penyebab ("Di atas batas: Makan (+5.000). Mohon sesuaikan pengeluaran di hari berikutnya.") atau "Pengeluaran kamu di batas aman"; baris Buffer hanya bila ada yang lewat; persentase hanya bila minimal dua kategori punya pengeluaran di luar jatah | Makan 10.000 + 15.000 dengan batas 20.000 menghasilkan "Di atas batas: Makan (+5.000)"; hari dengan Gym saja tidak menampilkan persentase |
| I4-03 | Hari tanpa catatan tetap mendapat rekap singkat | Pesan "tidak ada pengeluaran tercatat" terkirim |
| I4-04 | Jatah pos per kali tampil di rekap ("jatah N dari M kali, Rp X dari Rp Y") | Gym 2 dari 4 kali, Rp 100.000 dari Rp 200.000 |
| I4-05 | Rekap mingguan Minggu 23.00 (Senin sampai Minggu): total pekan, hemat atau lewat, jatah per kali, sisa Buffer, saldo tersisa | Makan batas 140.000, dicatat 120.000 menghasilkan "Selamat, minggu ini kamu hemat Rp 20.000" |
| I4-06 | Pekan yang terpotong pergantian bulan, rekap akhir bulan, dan struk bulanan otomatis di malam hari terakhir bulan | Rekap pekan terpotong dan struk bulanan terkirim pada malam hari terakhir bulan |
| I4-07 | Kelebihan pekan pada pos tiap hari (hasil bersih Senin sampai Minggu) dipotong dari Buffer saat rekap mingguan sebagai pembukuan, dengan peringatan kalau Buffer tidak cukup (K23) | Lewat 30.000 mengurangi Buffer 30.000 dan saldo tersisa tidak ikut berkurang dua kali |
| I4-08 | Jatah habis: pencatatan yang membuat pos per kali melewati kuota langsung mengambil selisihnya dari Buffer; balasan dan struk menyebutnya (K21) | Gym ke-5 pada jatah 4 kali Rp 50.000 mengurangi sisa Buffer 50.000 dan menulis "Jatah Gym sudah habis, dana Rp 50.000 diambil dari Buffer" |
| I4-09 | Kekurangan Buffer diusulkan dipotongkan ke pos Sekunder menurut urutan korban, dengan tombol [Setuju] dan [Ganti pos]; potongan berlaku pekan berikutnya dan tampil di rekap Minggu (butir 24, K34) | Kekurangan Rp 35.000 dengan urutan Jajan lebih dulu memotong Jajan 35.000; kekurangan Rp 35.000 dengan Gym pertama memotong 1 jatah Gym (Rp 50.000) dan Rp 15.000 kembali ke Buffer; Pokok tidak berubah; pos yang sisa alokasinya habis dilewati |

### Iterasi 5: Pemasukan dan ubah pos

| ID    | Yang harus bisa | Bukti selesai |
| ----- | --------------- | ------------- |
| I5-01 | `/masuk 200rb dari pacar` mencatat pemasukan ke dana belum dialokasikan; saldo awal tidak berubah | Dana belum dialokasikan bertambah 200.000; saldo awal sama |
| I5-02 | Setelah pemasukan, pop-up pilihan: tambah ke pos, jadikan Buffer, tambah tabungan (bot mengingatkan untuk menyisihkan), biarkan | Tiap pilihan mengubah angka yang benar |
| I5-03 | `/ubah` setelah dikunci: nominal, satuan, atau jumlah jatah berubah mulai hari ini, hari lalu tetap; jatah tidak boleh di bawah jumlah yang sudah dipakai; total alokasi tidak melebihi saldo awal + pemasukan (K39) | Ubah Makan dari 20.000 ke 25.000 tidak mengubah batas hari kemarin; Gym dari 4 jadi 3 kali mengembalikan Rp 50.000 ke dana belum dialokasikan; Gym yang sudah 3 kali tidak bisa diturunkan ke 2 |
| I5-04 | Pemasukan tampil sebagai baris terpisah di struk (bukan kategori keempat) | Struk menampilkan baris Pemasukan dan saldo tersisa yang benar |

### Iterasi 6: Multi-user dan retensi data

| ID    | Yang harus bisa | Bukti selesai |
| ----- | --------------- | ------------- |
| I6-01 | `/start` menjelaskan data yang disimpan dan masa simpan 3 bulan | Teks tampil sebelum pengguna memasukkan data apa pun |
| I6-02 | Tiap tanggal 1 (waktu lokal pengguna) data bulan di luar jendela dihapus; jendela = bulan berjalan + 2 bulan sebelumnya | Data Januari terhapus 1 April, Februari sampai April tetap |
| I6-03 | `/hapus_data` menghapus semua data pengguna setelah konfirmasi dua langkah | Setelah konfirmasi, `/pos` menampilkan pengguna kosong |
| I6-04 | Batas laju per pengguna; hanya chat pribadi yang dilayani | Pesan beruntun berlebihan ditolak sementara; grup tidak direspons |
| I6-05 | Uji dengan minimal 3 akun dan 2 zona waktu | Rekap tiba di jam 23.00 masing-masing zona |
| I6-06 | Cadangan database (kalau dibuat) ikut aturan retensi dan tidak masuk repo | Cadangan lebih tua dari jendela tidak tersisa |
| I6-07 | `/riwayat`: tombol bulan yang masih ada di jendela; memilih bulan menampilkan struk bulanan yang dibuat ulang dari data; bulan di luar jendela dijawab "data sudah dihapus sesuai masa simpan 3 bulan"; bulan tanpa rencana atau tanpa catatan ditangani dengan pesan jelas | Dengan data Okt, Nov, Des: `/riwayat` menampilkan tiga bulan; struk Nov sama dengan yang dihitung ulang dari catatannya; setelah penghapusan 1 April bulan Jan tidak lagi muncul |

### Iterasi 7: Deploy (garis finis)

| ID    | Yang harus bisa | Bukti selesai |
| ----- | --------------- | ------------- |
| I7-01 | Hosting dipilih dengan mengecek ulang syarat dan harga saat itu; keputusan dicatat | Entri baru di catatan keputusan |
| I7-02 | Konfigurasi lewat `.env`, database di volume terpisah, bisa dijalankan dengan Docker | Bot menyala dari nol dengan satu perintah |
| I7-03 | Bot berjalan terus dan menyala lagi otomatis kalau mati | Hidup minimal 7 hari tanpa campur tangan |
| I7-04 | README dengan cara pakai, tangkapan layar struk, dan tautan bot | README terbaca tanpa konteks tambahan |
| I7-05 | Repo siap publik: tidak ada token atau data pengguna di berkas maupun riwayat commit | Pemindaian riwayat commit tidak menemukan token |
| I7-06 | Bot menyajikan data struk lewat alamat HTTPS yang hanya menerima permintaan dari halaman struk (CORS), dengan kode berkedaluwarsa; tautan mati bila data dihapus atau kode kedaluwarsa | Tautan kedaluwarsa dan tautan setelah `/hapus_data` menampilkan pesan "data tidak tersedia" |


### Iterasi 8 (opsional): Form Mini App

| ID    | Yang harus bisa | Bukti selesai |
| ----- | --------------- | ------------- |
| I8-01 | Halaman Mini App untuk tambah dan ubah pos (dropdown kategori, pilihan satuan, nominal, pratinjau total) di GitHub Pages, memakai logika hitung yang sama | Form terbuka dari tombol di bot dan menampilkan total yang sama dengan bot |
| I8-02 | Bot memverifikasi `initData` sebelum menerima data dari Mini App | Data dengan tanda tangan salah ditolak |
| I8-03 | Form menggantikan alur teks untuk penyusunan rencana; teks satu baris tetap berfungsi sebagai cadangan | Rencana contoh bisa dibuat lewat form dan lewat teks dengan hasil sama |

## Pengujian dan UAT

Pengujian berlapis (K31). Tes lebih penting daripada biasanya karena ini hitungan uang dan banyak kasus tepi.

| Lapisan | Yang diuji | Cara |
| ------- | ---------- | ---- |
| Unit | Aturan hitung: hari aktif, total pos, jatah, Buffer, persentase, hemat mingguan, parsing nominal | Vitest; dikerjakan tes dulu |
| Skenario bot | Alur percakapan (setup, catat, rekap) | Vitest dengan Telegram palsu dan jam simulasi |
| Snapshot struk | Hasil gambar tiap jenis struk | Perbandingan PNG dengan acuan tersimpan |
| UAT | Alur sebenarnya di Telegram | Pemilik menjalankan skrip Given/When/Then di `00_Admin/uat/` dan mengisi tabel lulus atau gagal |

Test case ditulis sebagai `TC-xx` di `00_Admin/test_case.md`, tiap TC menyebut butir aturan hitung dan ID roadmap yang diuji. Contoh kasus tepi yang wajib ada: jatah habis lalu Buffer habis, pemasukan di tengah pekan, ubah nominal di tengah bulan, mulai bulan di hari Minggu, pekan pertama dan terakhir terpotong, `/undo` setelah jatah habis, bentuk input nominal (`25rb`, `25.000`, `25,5rb`), hari tanpa catatan, pergantian bulan, Lainnya tanpa catatan, dan Lainnya saat Buffer Rp 0.

Iterasi dianggap selesai kalau semua butir tercentang, CI hijau, dan UAT iterasi itu lulus.

## Teknologi (K29)

- **Bahasa dan kerangka bot:** Node.js 22 dengan TypeScript (ESM) dan grammY. Alasan: pemilik sudah memakai JavaScript di Monthly Budgeting; TypeScript menangkap salah tipe pada hitungan uang; `hitung.js` dan `format.js` dipindah dan diuji ulang.
- **Database:** SQLite (satu berkas) lewat `better-sqlite3`. Cukup untuk puluhan sampai ratusan pengguna.
- **Struk:** digambar oleh halaman web (K37), dengan font IBM Plex Mono yang disertakan di repo dan unduhan PNG di browser seperti Monthly Budgeting. Bot menyajikan data lewat server HTTP kecil (Hono) dengan kode berkedaluwarsa; bot tidak menggambar gambar sendiri.
- **Penjadwal:** satu pengulang tiap menit di dalam bot yang memeriksa pengguna mana yang jam lokalnya sudah waktunya, dengan catatan "rekap sudah terkirim" di database supaya tidak dobel.
- **Pengujian dan mutu:** Vitest, ESLint, Prettier; CI GitHub Actions menjalankan lint, tipe, dan tes tiap PR.
- **Mode terima pesan:** long polling untuk pengembangan; webhook dipertimbangkan nanti kalau hosting menuntutnya.
- **Pengemasan:** Docker, supaya hosting bisa diganti tanpa menulis ulang.
- **Dokumentasi visual:** Mermaid di dalam Markdown, tampil langsung di GitHub (K31).
- **Form (Iterasi 8, opsional):** halaman Mini App di GitHub Pages, memakai logika hitung yang sama (K32).

## Hosting (keputusan ditunda ke Iterasi 7)

Syarat dari pemilik: paling murah dan mungkin; kalau perlu gratis tapi stabil. Hasil pengecekan 16 Des 2026:

| Opsi | Biaya | Penilaian |
| ---- | ----- | --------- |
| Laptop sendiri | Gratis | Hanya untuk pengembangan; bot mati kalau laptop mati |
| Oracle Cloud Always Free (VM) | Gratis | Berisiko: dokumentasi Oracle menyebut instance dianggap idle kalau selama 7 hari CPU (persentil ke-95) di bawah 20%, jaringan di bawah 20%, dan (untuk shape A1) memori di bawah 20%, lalu bisa diambil kembali. Bot ini memang nyaris idle. Kuota Ampere A1 juga dipangkas pada Juni 2026 menjadi 2 OCPU dan 12 GB. |
| Cloudflare Workers (paket gratis) | Gratis | Batas CPU 10 ms per permintaan dan per cron; menggambar PNG tidak muat. Hanya cocok kalau gambar dibuat di tempat lain. |
| PaaS dengan kredit bulanan kecil (misalnya Railway) | Kredit terbatas, bukan gratis selamanya | Bisa cukup untuk bot kecil; cek syarat saat deploy |
| VPS murah berbayar | Biaya bulanan kecil (cek harga saat deploy) | Paling stabil dan paling sedikit kejutan |

Keputusan sementara: kode dibuat portabel (Docker, `.env`, SQLite di satu berkas) dan pilihan hosting dikunci di I7-01. Kecenderungan saat ini: VPS murah atau PaaS dengan kredit; Oracle hanya kalau risiko reclaim diterima. Sumber ada di `catatan_keputusan.md` (K16).

## Privasi dan retensi

- Data yang disimpan seminimal mungkin: ID chat Telegram, zona waktu, rencana, pos, catatan pengeluaran dan pemasukan. Nama dan username Telegram tidak disimpan.
- Jendela retensi 3 bulan bergulir: bulan berjalan + 2 bulan sebelumnya. Data bulan yang keluar jendela dihapus tiap tanggal 1 (Jan, Feb, Mar; lalu Feb, Mar, Apr; lalu Mar, Apr, Mei; dan seterusnya). Profil pengguna yang tidak punya data lagi di jendela ikut dihapus.
- `/hapus_data` menghapus semuanya kapan saja.
- Token bot hanya di `.env` dan variabel lingkungan hosting, tidak pernah di repo.
- Cadangan database, kalau dibuat, mengikuti aturan retensi yang sama.
- Operator bot (pemilik proyek) secara teknis bisa membaca database; ini dinyatakan jujur di `/start`.

## Risiko

| Risiko | Penanganan |
| ------ | ---------- |
| Mencatat terasa ribet, pengguna berhenti di minggu kedua | Satu pesan langsung tercatat; tombol hanya muncul kalau ambigu (I2-01, I2-02) |
| Hosting gratis tidak stabil atau diambil kembali | Kode portabel; hosting diputuskan di I7-01 dengan data terbaru |
| Rekap terkirim dobel atau terlewat saat bot restart | Catatan "rekap terkirim" per pengguna per hari; kirim ulang yang terlewat (I4-01) |
| Salah zona waktu | Zona per pengguna, default WIB, bisa diganti (I1-02) |
| Data keuangan orang lain | Data minimal, retensi 3 bulan, `/hapus_data`, penjelasan di `/start` |
| Bot mati sehingga tautan struk tidak bisa dibuka | Ringkasan teks tetap terkirim di chat; hosting yang menyala lagi otomatis (I7-03) |
| Token bot bocor ke repo | `.gitignore`, cek di I0-02 dan I7-05 |
| Lingkup melebar | Ide baru masuk `bank_ide.md` dulu, bukan langsung dikerjakan |
| Hasil kerja otomatis tidak dipahami pemilik | PR kecil, Claude Code berhenti di PR, ringkasan dan bukti di tiap PR, UAT oleh pemilik (K30) |
| Tes hijau tapi tampilan atau alur terasa salah | Snapshot struk, skrip UAT di Telegram sungguhan, mock sebagai acuan |
| Telegram sulit diuji otomatis | Telegram palsu untuk skenario; alur asli diuji lewat UAT manual |
| Hitungan Buffer membingungkan | Aturan butir 13, 15, 21, 22 ditulis eksplisit dan dicakup test case |

## Hal yang masih terbuka

Dicatat di `catatan_keputusan.md` bagian B (B1). B1 punya bawaan dan tidak menghalangi Iterasi 0; B1 diputuskan di I7-01.

