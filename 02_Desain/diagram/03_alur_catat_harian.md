# Alur 2: catat pengeluaran harian

```mermaid
flowchart TD
  subgraph PG["Pengguna"]
    a1(["Kirim pesan, contoh: makan 25000"])
    a2["Pilih pos dari tombol"]
    a3["Isi catatan, contoh: sawer streamer"]
    a4(["Selesai"])
  end
  subgraph BT["Bot"]
    b1{"Nominal valid?"}
    b2["Tolak dengan pesan jelas"]
    b3{"Nama pos dikenal?"}
    b4["Tampilkan tombol pos, terakhir Lainnya"]
    b5{"Pilih Lainnya?"}
    b6{"Pos per kali dan melebihi jatah?"}
    b7["Ambil selisih dari Buffer dan tulis: Jatah X sudah habis, dana Rp Y diambil dari Buffer"]
    b8["Simpan catatan menurut tanggal lokal pengguna"]
    b9["Balas total pos hari ini terhadap batas"]
    b10["Simpan sebagai Lainnya dan ambil dari Buffer"]
  end
  a1 --> b1
  b1 -->|"tidak"| b2 --> a4
  b1 -->|"ya"| b3
  b3 -->|"ya"| b6
  b3 -->|"tidak"| b4 --> a2 --> b5
  b5 -->|"tidak"| b6
  b5 -->|"ya"| a3 --> b10 --> b9
  b6 -->|"ya"| b7 --> b8
  b6 -->|"tidak"| b8
  b8 --> b9 --> a4
```
