# Alur 4: pemasukan, ubah pos, hapus jatah

```mermaid
flowchart TD
  subgraph PG["Pengguna"]
    a1(["Kirim /masuk 200rb dari pacar"])
    a2["Pilih: tambah ke pos, jadikan Buffer, tambah tabungan, atau biarkan"]
    a3(["Kirim /ubah"])
    a4["Pilih pos dan ubah nominal, satuan, atau hapus jatah"]
    a5(["Selesai"])
  end
  subgraph BT["Bot"]
    b1["Tambah ke dana belum dialokasikan, saldo awal tetap"]
    b2["Terapkan pilihan dan tampilkan angka baru"]
    b3{"Hapus jatah di bawah jumlah yang sudah dipakai?"}
    b4["Tolak dengan pesan jelas"]
    b5{"Total alokasi melebihi saldo awal ditambah pemasukan?"}
    b6["Tolak dan tampilkan kurang Rp X"]
    b7["Berlaku mulai hari ini, hari lalu tetap, dana jatah dihapus kembali ke belum dialokasikan"]
  end
  a1 --> b1 --> a2 --> b2 --> a5
  a3 --> a4 --> b3
  b3 -->|"ya"| b4 --> a5
  b3 -->|"tidak"| b5
  b5 -->|"ya"| b6 --> a5
  b5 -->|"tidak"| b7 --> a5
```
