# Bug Hunt

**Main:** <https://ravelino-r.github.io/BugHunt/>

Game singkat tentang menguji perangkat lunak. Anda belanja di toko online yang sengaja dibuat rusak, menyorot bagian yang salah dengan senter, lalu menyusun laporan bug. Laporan yang benar memasukkan bug-nya ke toples. Ada sepuluh bug.

Dibuat dengan React dan TypeScript, tanpa server. Tersedia dalam bahasa Indonesia dan Inggris.

![Toko Rimba, dengan senter menyorot baris potongan dan tiga bug di dalam toples](docs/gambar/senter.jpg)

## Cara main

1. Belanja seperti biasa, dan bandingkan yang terjadi dengan **Aturan toko**.
2. Kalau ada yang aneh, tekan **Nyalakan senter**, lalu klik bagian yang salah.
3. Pilih kejadiannya, aturan yang dilanggar, dan langkah untuk mengulangnya.

Bug ringan bernilai 10, sedang 20, dan berat 30. Langkah berlebih, petunjuk, dan laporan yang ditolak mengurangi nilai.

![Formulir laporan dengan kejadian, langkah, dan aturan](docs/gambar/laporan.jpg)

## Cara laporan dinilai

Isi toko dihitung dari daftar tindakan pemain ([`toko.ts`](src/toko/toko.ts)), jadi tindakan yang sama selalu memberi hasil yang sama. Laporan diterima kalau ([`nilai.ts`](src/permainan/nilai.ts)):

- **Bug-nya sedang terlihat.** Toko dibandingkan dengan toko yang sama tanpa bug itu, dan bagian yang ditandai harus berbeda.
- **Penjelasannya cocok** dengan bug tersebut.
- **Langkahnya bisa diulang.** Langkah pilihan pemain dijalankan di toko baru, dan bug harus muncul lagi.

## Bug dan tesnya

Tiap bug diuji dua kali di [`bug.test.ts`](src/toko/bug.test.ts): toko sehat harus memenuhi aturan, dan toko rusak harus melanggarnya. Satu tes lain menelusuri urutan tindakan dari yang terpendek, untuk membuktikan jumlah langkah tersingkat tiap bug.

<details>
<summary>Buka daftar bug (bocoran)</summary>

| Bug | Tingkat | Keparahan | Langkah tersingkat |
|---|---|---|---|
| Nama barang salah ketik di keranjang | Mudah | Ringan | 1 |
| Barang tidak ketemu kalau huruf besar atau kecilnya berbeda | Mudah | Sedang | 1 |
| Dua barang yang sama dihitung satu | Mudah | Ringan | 2 |
| Harga diurutkan sebagai teks | Sedang | Sedang | 1 |
| Subtotal tepat Rp200.000 masih kena ongkir | Sedang | Berat | 3 |
| Pesanan diterima dengan nomor HP yang tidak valid | Sedang | Sedang | 3 |
| Potongan tidak berubah saat isi keranjang berubah | Sedang | Berat | 3 |
| Kupon terpakai dua kali dengan huruf berbeda | Sulit | Berat | 3 |
| Tombol + di keranjang melewati stok | Sulit | Berat | 2 |
| Potongan pesanan lama muncul di pesanan baru | Sulit | Berat | 5 |

</details>

## Menjalankan di komputer

Memerlukan Node 26.

```sh
npm install
npm run dev          # buka alamat yang tampil
npm test             # aturan toko, bug, penilaian, dan teks
npx playwright test  # alur di browser, memakai Chrome yang terpasang
```

Rancangan dan rencana kerjanya ada di [`docs/`](docs/).

Toko Rimba, barang, dan pesanannya contoh. Kemajuan hanya tersimpan di browser, dan tidak ada data yang dikirim.
