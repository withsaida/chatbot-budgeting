# State: siklus rencana satu bulan

```mermaid
stateDiagram-v2
  [*] --> Draf: /setup
  Draf --> Draf: tambah, ubah, hapus pos
  Draf --> Terkunci: kunci (alokasi tidak melebihi saldo awal)
  Terkunci --> Terkunci: catat, pemasukan, ubah pos, potongan pekan
  Terkunci --> Selesai: malam hari terakhir bulan, struk bulanan terkirim
  Selesai --> Dalam_riwayat: bulan berikutnya berjalan
  Dalam_riwayat --> Dihapus: lewat jendela 3 bulan atau /hapus_data
  Dihapus --> [*]
```

Saldo awal tidak berubah setelah status Terkunci (K13). Tautan struk bulan yang Dihapus ikut mati (K37).
