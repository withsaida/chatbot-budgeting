# Alur 3: rekap otomatis

```mermaid
flowchart TD
  subgraph JD["Penjadwal (tiap menit)"]
    j1["Cari pengguna yang jam lokalnya 23.00 dan belum menerima rekap hari ini"]
    j2{"Hari ini Minggu?"}
    j3{"Hari ini hari terakhir bulan?"}
  end
  subgraph BT["Bot"]
    b1["Hitung rekap harian"]
    b2["Terbitkan kode struk berkedaluwarsa dan kirim tautan plus ringkasan"]
    b3["Hitung hemat mingguan Senin sampai Minggu"]
    b4{"Ada kekurangan di luar Buffer?"}
    b5["Usulkan potongan menurut urutan korban dengan tombol Setuju dan Ganti pos"]
    b6["Hitung struk bulanan"]
    b7["Catat rekap sudah terkirim agar tidak dobel"]
  end
  subgraph PG["Pengguna"]
    p1{"Setuju?"}
    p2["Pilih pos lain untuk dikorbankan"]
    p3["Potongan berlaku mulai Senin berikutnya"]
  end
  j1 --> b1 --> b2 --> j2
  j2 -->|"ya"| b3 --> b4
  j2 -->|"tidak"| j3
  b4 -->|"ya"| b5 --> p1
  p1 -->|"ya"| p3 --> j3
  p1 -->|"ganti"| p2 --> p3
  b4 -->|"tidak"| j3
  j3 -->|"ya"| b6 --> b2
  j3 -->|"tidak"| b7
  b2 -.-> b7
```

Catatan: bila bot mati lalu hidup lagi di hari yang sama, rekap yang terlewat tetap dikirim satu kali (I4-01).
