# Alur 1: setup rencana

```mermaid
flowchart TD
  subgraph PG["Pengguna"]
    a1(["Kirim /start"])
    a2["Baca data yang disimpan dan masa simpan 3 bulan"]
    a3["Kirim /setup dan isi saldo awal"]
    a4["Tambah pos lewat tombol atau teks satu baris"]
    a5["Atur urutan korban pos Sekunder"]
    a6["Tekan Kunci rencana"]
    a7["Sisihkan tabungan lalu tekan Sudah kusisihkan"]
    a12(["Selesai"])
  end
  subgraph BT["Bot"]
    b1["Buat pengguna dan zona waktu bawaan WIB"]
    b2["Hitung hari aktif dan total tiap pos"]
    b3{"Total alokasi lebih dari saldo awal?"}
    b4["Tolak kunci, tampilkan kurang Rp X dan pos berurutan dari terbesar"]
    b5{"Alokasi kurang dari saldo awal?"}
    b6["Pop-up dana belum dialokasikan: jadikan Buffer, tambah ke pos, atau biarkan"]
    b7["Kunci saldo awal dan simpan rencana"]
    b8["Kirim tautan struk rencana dan ringkasan teks"]
  end
  a1 --> b1 --> a2 --> a3 --> a4 --> a5 --> a6 --> b2 --> b3
  b3 -->|"ya"| b4 --> a4
  b3 -->|"tidak"| b5
  b5 -->|"ya"| b6
  b5 -->|"tidak"| b7
  b6 -->|"Biarkan"| b7
  b6 -->|"Jadikan Buffer atau Tambah ke pos"| a4
  b7 --> b8 --> a7 --> a12
```
