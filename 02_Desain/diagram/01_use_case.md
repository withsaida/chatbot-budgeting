# Use case

Pelaku: **Pengguna** (pemilik rencana), **Penjadwal** (bagian bot yang berjalan sendiri), dan **Telegram** (saluran).

```mermaid
flowchart LR
  P(["Pengguna"])
  J(["Penjadwal"])
  subgraph Bot["Chatbot Budgeting"]
    U1(["Mulai dan baca masa simpan data"])
    U2(["Susun rencana bulan"])
    U3(["Kunci rencana"])
    U4(["Catat pengeluaran"])
    U5(["Catat Lainnya dengan catatan"])
    U6(["Catat pemasukan"])
    U7(["Ubah pos atau hapus jatah"])
    U8(["Atur urutan korban Sekunder"])
    U9(["Lihat struk hari, minggu, bulan, rencana"])
    U10(["Lihat riwayat bulan"])
    U11(["Ganti zona waktu"])
    U12(["Hapus semua data"])
    U13(["Setujui potongan pekan depan"])
    S1(["Kirim rekap harian 23.00"])
    S2(["Kirim rekap mingguan Minggu"])
    S3(["Kirim struk bulanan akhir bulan"])
    S4(["Hapus data di luar 3 bulan"])
  end
  P --> U1
  P --> U2
  P --> U3
  P --> U4
  U4 -.->|"nama pos tidak dikenal"| U5
  P --> U6
  P --> U7
  P --> U8
  P --> U9
  P --> U10
  P --> U11
  P --> U12
  S2 --> U13
  P --> U13
  J --> S1
  J --> S2
  J --> S3
  J --> S4
```
