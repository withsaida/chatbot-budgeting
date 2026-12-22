# UAT Iterasi 1: Menyusun rencana bulan

Dijalankan oleh Saida di Telegram sungguhan, dengan bot **dev** (bukan bot produksi). Versi 0.1 · 17 Des 2026.

**Syarat sebelum mulai:** PR Iterasi 1 terbuka, CI hijau, bot dev berjalan dari cabang PR di komputermu (`npm run dev`), dan kamu punya dua akun Telegram untuk skenario U1-01.

**Cara mengisi:** jalankan tiap skenario, tulis Lulus atau Gagal, dan catat yang terlihat kalau gagal. Jangan menekan Merge sebelum semua baris Lulus. Kalau ada yang gagal, tempel tabel ini ke chat Claude Code.

| ID | Skenario | TC | Butir |
| -- | -------- | -- | ----- |
| U1-01 | Data terpisah antar akun | TC-074 | I1-01 |
| U1-02 | Zona waktu | TC-068 | I1-02 |
| U1-03 | Saldo awal dan hari aktif | TC-004, 014, 015 | I1-03 |
| U1-04 | Tambah pos lewat teks satu baris | TC-009, 010, 011 | I1-04 |
| U1-05 | Nama kembar dan Buffer | TC-012, 013 | I1-05 |
| U1-06 | Total dan persentase | TC-017, 018, 019 | I1-06 |
| U1-07 | Alokasi melebihi saldo | TC-020 | I1-07 |
| U1-08 | Alokasi kurang dari saldo | TC-021 | I1-08 |
| U1-09 | Kunci rencana | TC-023, 024, 025 | I1-09 |
| U1-10 | Urutan korban | TC-026 | I1-10 |

## U1-01 Data terpisah antar akun
- **Given** akun A sudah `/start` dan menyusun satu pos.
- **When** akun B menekan `/start` lalu `/pos`.
- **Then** akun B tidak melihat pos milik A, dan teks `/start` menjelaskan data yang disimpan dan masa simpan 3 bulan.

## U1-02 Zona waktu
- **Given** akun baru.
- **When** kamu mengirim `/zona`.
- **Then** zona aktif WIB tampil; setelah memilih WITA dan mengirim `/zona` lagi, WITA tersimpan.

## U1-03 Saldo awal dan hari aktif
- **Given** `/setup`, tanggal mulai hari ini (17 Des 2026).
- **When** kamu mengisi saldo awal `2,5jt`.
- **Then** saldo tampil Rp 2.500.000 dan hari aktif 15. Mengisi `2.500.000` dan `2500000` memberi hasil yang sama.

## U1-04 Tambah pos lewat teks satu baris
- **Given** `/setup` aktif.
- **When** kamu mengirim `makan 20rb/hari pokok`, lalu `gym 50rb x4 sekunder`, lalu `kos 900rb`.
- **Then** Makan (Pokok, tiap hari, Rp 20.000) dan Gym (Sekunder, per kali 4 x Rp 50.000) langsung terbuat; untuk `kos 900rb` bot menanyakan kategori lewat tombol.

## U1-05 Nama kembar dan Buffer
- **When** kamu menambah `makan 10rb/hari pokok` setelah Makan ada.
- **Then** ditolak dengan "Nama pos sudah ada".
- **When** kamu mengirim `/pos`, menekan **Ubah pos**, lalu memilih **Buffer**.
- **Then** hanya ada **Ubah nominal / jumlah** dan **Kembali**; tidak ada tombol hapus atau ganti nama. **Kembali** membawa ke daftar pos di pesan yang sama.
- **When** kamu memilih pos lain, menekan **Hapus**, lalu **Batal**, kemudian **Hapus** lagi dan **Ya, hapus**.
- **Then** **Batal** tidak menghapus apa pun; **Ya, hapus** menghapus pos itu dan pesan kembali ke layar utama.

## U1-06 Total dan persentase
- **Given** Makan 20.000 tiap hari (mulai tgl 17), Gym 4 x 50.000, Kos 900.000.
- **Then** Makan Rp 300.000, Gym Rp 200.000, total per kategori benar, dan persentase kategori berjumlah 100%.

## U1-07 Alokasi melebihi saldo
- **Given** saldo awal Rp 1.750.000 dan total alokasi Rp 2.500.000.
- **When** kamu menekan Kunci.
- **Then** ditolak dengan "kurang Rp 750.000", pos tampil dari Sekunder dengan nominal terbesar lebih dulu, tiap pos punya tombol Ubah, dan bot tidak mengubah angka sendiri.

## U1-08 Alokasi kurang dari saldo
- **Given** saldo awal Rp 2.500.000 dan alokasi Rp 1.750.000.
- **When** kamu menekan Kunci.
- **Then** muncul "Dana sebesar Rp 750.000 belum dialokasikan" dengan tombol Jadikan Buffer, Tambah ke pos, Biarkan.

## U1-09 Kunci rencana
- **When** kamu mengunci rencana yang punya pos Tabungan Rp 1.000.000.
- **Then** bot menulis "silakan langsung sisihkan Rp 1.000.000 ke celengan/rekening tabungan" dengan tombol Sudah kusisihkan, dan mengirim tautan struk rencana.
- **When** kamu mencoba mengubah saldo awal setelah kunci.
- **Then** ditolak.
- **When** rencana tanpa pos Tabungan dikunci.
- **Then** pesan tabungan tidak muncul.

## U1-10 Urutan korban
- **Given** pos Sekunder Kopi, Jajan, Gym.
- **Then** urutan bawaan dimulai dari pos paling bawah, bisa diubah, dan Buffer tidak ada dalam urutan.

## Hasil

| ID | Lulus / Gagal | Catatan |
| -- | ------------- | ------- |
| U1-01 | Lulus | Teks /start tentang data yang disimpan dan masa simpan belum ada (I6-01) |
| U1-02 | Lulus | |
| U1-03 | Lulus | |
| U1-04 | Lulus | |
| U1-05 | Lulus | |
| U1-06 | Lulus | |
| U1-07 | Lulus | |
| U1-08 | Lulus | |
| U1-09 | Lulus | Tautan struk belum berlaku sampai Iterasi 3 |
| U1-10 | Lulus | |

Tanggal UAT: 22 Des 2026 · Dijalankan oleh: Saida · Keputusan: Merge
