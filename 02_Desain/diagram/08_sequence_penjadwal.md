# Sequence: penjadwal dan tautan struk

```mermaid
sequenceDiagram
  autonumber
  participant J as Penjadwal
  participant D as Database
  participant H as Server HTTP bot
  participant T as Telegram
  participant U as Pengguna
  participant W as Halaman struk

  loop tiap menit
    J->>D: cari pengguna jam lokal 23.00 tanpa rekap hari ini
    D-->>J: daftar pengguna
  end
  J->>D: hitung rekap (harian, mingguan, bulanan)
  J->>D: buat kode struk berkedaluwarsa
  J->>T: kirim tautan dan ringkasan teks
  T-->>U: pesan rekap
  J->>D: catat rekap sudah terkirim
  U->>W: buka tautan
  W->>H: minta data dengan kode
  H->>D: cek kode dan masa berlaku
  alt kode sah dan data masih ada
    D-->>H: data struk
    H-->>W: data struk
    W-->>U: tampilkan struk dan tombol unduh PNG
  else kedaluwarsa atau data dihapus
    H-->>W: data tidak tersedia
    W-->>U: pesan data tidak tersedia
  end
```
