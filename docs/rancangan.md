# Rancangan Bug Hunt (pendekatan disetujui 2026-12-27)

**Tujuan:** game singkat di browser. Pemain menguji toko online yang sengaja dibuat rusak, menandai yang salah, lalu menyusun laporan bug. Proyek ini menunjukkan cara berpikir Ravelino sebagai QA.

**Untuk siapa:** perekrut yang datang dari portofolio. Mereka harus bisa langsung bermain, tanpa akun dan tanpa membaca panduan panjang. (Ini dugaan yang sudah disampaikan dan belum dikoreksi.)

**Gagal kalau:** terasa seperti kuis tebak-tebakan, atau perilaku yang benar dinilai sebagai bug (dan sebaliknya).

**Disetujui Ravelino:** toko utuh, aturan toko yang terbuka, temuan yang harus dipicu, laporan dari jejak tindakan, sepuluh bug dalam tiga tingkat, skor, petunjuk, dua bahasa, dan tanpa server.

Butir bertanda **(usulan)** adalah pilihan saya saat menulis dokumen ini. Semuanya masih bisa diganti.

## Pendekatan

| Pilihan | Pertimbangan |
|---|---|
| **Toko utuh (dipilih)** | Paling mirip kerja QA sungguhan. Pemain baru butuh panduan untuk bug pertama. |
| Level pendek | Paling mudah dipahami, tetapi terasa seperti kuis. |
| Laporan dinilai AI | Paling leluasa, tetapi ada biaya, butuh server, dan nilainya bisa tidak konsisten. |

## Layar

```
┌ TOKO RIMBA ───────────────┬ BUKU TEMUAN ───────┐
│ Kaos       2 x 50.000     │ Ditemukan 3 / 10   │
│ Kupon HEMAT10  [Pakai]    │ Skor 70 · 04:12    │
│ Total      ...            │ [ Tandai bug ]     │
│ [Bayar]                   │ [ Aturan toko ]    │
│                           │ [ Petunjuk ]       │
└───────────────────────────┴────────────────────┘
```

- **Pembuka:** satu kalimat tujuan dan tombol "Mulai".
- **Toko:** katalog dengan pencarian dan urutan, keranjang, kupon, nomor HP, dan "Bayar" dalam satu halaman.
- **Buku temuan:** di samping toko pada layar lebar, dan bilah bawah yang bisa dibuka pada HP.
- **Hasil akhir:** semua bug, mana yang ditemukan, penjelasannya, dan tombol salin laporan.

**(usulan)** Toko fiktif ini bernama "Toko Rimba". Nomor HP diminta rekaan, dan tidak ada data yang dikirim ke mana pun.

## Isi toko

| Id | Nama (ID / EN) | Harga | Stok |
|---|---|---|---|
| `kaos` | Kaos Polos / Plain Shirt | 50.000 | 5 |
| `topi` | Topi Rimba / Jungle Hat | 35.000 | 3 |
| `tas` | Tas Kanvas / Canvas Bag | 120.000 | 2 |
| `botol` | Botol Minum / Water Bottle | 45.000 | 4 |
| `payung` | Payung Lipat / Folding Umbrella | 60.000 | 6 |
| `kaki` | Kaus Kaki / Wool Socks | 15.000 | 10 |
| `lampu` | Lampu Meja / Desk Lamp | 90.000 | 1 |
| `buku` | Buku Catatan / Pocket Notebook | 25.000 | 8 |

Pencarian mencocokkan nama dalam kedua bahasa, supaya mengganti bahasa tidak mengubah hasil permainan.

## Aturan toko

Daftar ini selalu bisa dibuka pemain.

| Id | Aturan |
|---|---|
| `nama` | Nama barang di keranjang sama persis dengan di katalog. |
| `cari` | Pencarian tidak membedakan huruf besar dan kecil. |
| `urut` | "Termurah" mengurutkan harga dari yang terendah. |
| `lencana` | Angka di ikon keranjang menghitung semua barang, bukan jenisnya. |
| `stok` | Jumlah di keranjang tidak bisa melebihi stok. Stok berkurang setelah pesanan dibuat. |
| `ongkir` | Ongkir Rp15.000. Gratis untuk subtotal mulai dari Rp200.000, sebelum potongan. |
| `potongan` | HEMAT10 memotong 10% untuk subtotal mulai dari Rp100.000. Potongan mengikuti isi keranjang. |
| `kupon-sekali` | Kupon hanya bisa dipakai sekali per pesanan. Huruf besar dan kecil dianggap sama. |
| `kupon-baru` | Pesanan baru dimulai tanpa kupon. |
| `hp` | Nomor HP berisi 10 sampai 13 angka, tanpa huruf. |
| `total` | Total = subtotal - potongan + ongkir. |
| `kosong` | Setelah pesanan dibuat, keranjang menjadi kosong. |

Dua aturan terakhir tidak dilanggar, jadi jumlah aturan tidak membocorkan jumlah atau letak bug.

## Sepuluh bug

| Id | Yang terjadi | Bagian yang bisa ditandai | Aturan | Tingkat | Keparahan | Langkah tersingkat |
|---|---|---|---|---|---|---|
| `salah-ketik` | Nama Payung Lipat salah ketik di keranjang ("Payung Lpiat" / "Fodling Umbrella") | nama | `nama` | mudah | ringan | 1 |
| `cari-huruf` | Mencari "kaos" tidak menemukan Kaos Polos | katalog | `cari` | mudah | sedang | 1 |
| `lencana` | Dua barang yang sama dihitung satu | lencana | `lencana` | mudah | ringan | 2 |
| `urut-teks` | Barang Rp120.000 tampil paling depan | katalog | `urut` | sedang | sedang | 1 |
| `ongkir-batas` | Subtotal tepat Rp200.000 masih kena ongkir | ongkir, total | `ongkir` | sedang | berat | 3 |
| `nomor-hp` | Pesanan diterima dengan nomor berisi huruf | pesanan | `hp` | sedang | sedang | 3 |
| `potongan-basi` | Potongan tidak berubah saat isi keranjang berubah | potongan, total | `potongan` | sedang | berat | 3 |
| `kupon-dobel` | Kupon terpakai dua kali dengan huruf berbeda (HEMAT10, lalu hemat10) | potongan, total | `kupon-sekali` | sulit | berat | 3 |
| `stok-minus` | Tombol + di keranjang melewati stok, sehingga stok bisa minus | jumlah, stok, subtotal, total | `stok` | sulit | berat | 2 |
| `kupon-terbawa` | Potongan pesanan lama muncul di pesanan baru | potongan, total | `kupon-baru` | sulit | berat | 5 |

Jumlah langkah ini sudah diperiksa dengan skrip sementara yang mencoba semua urutan tindakan dari yang terpendek. Tes otomatis proyek mengulang pemeriksaan itu.

Bug tidak diperbaiki setelah ditemukan. Semuanya menyala bersamaan selama permainan.

## Cara temuan dinilai

Semua tindakan di toko dicatat sebagai **jejak**. Isi toko selalu dihitung ulang dari jejak, sehingga urutan tindakan yang sama selalu memberi hasil yang sama.

1. Pemain menekan "Tandai bug", lalu memilih bagian toko. Selama menandai, tombol toko tidak bekerja. Esc membatalkan.
2. Pemain memilih aturan yang dilanggar, hal yang terjadi, dan langkah dari jejaknya. Game belum memberi tahu benar atau salah.
3. Saat dikirim, laporan diterima kalau ketiganya benar:
   - **Bug sedang tampak.** Toko dibandingkan dengan toko yang sama tanpa bug itu. Bagian yang ditandai harus berbeda.
   - **Aturan dan kejadiannya cocok** dengan bug tersebut.
   - **Langkahnya bisa diulang.** Langkah pilihan pemain dimainkan ulang dari toko baru, dan bug harus muncul di bagian yang sama.
4. Kalau ditolak, game menyebut alasannya: bagian itu sesuai aturan, penjelasannya belum cocok, atau langkahnya tidak memunculkan bug. Isian tetap ada supaya bisa diperbaiki.

5. Kalau bagian yang ditandai memang salah, tetapi karena bug di bagian lain, game mengatakannya dan poin tidak berkurang.
6. Untuk nama, jumlah, dan stok, barang yang ditandai harus barang yang salah.

**Rincian yang saya tetapkan saat memeriksa ulang (usulan):**

- Langkah yang bisa dipilih adalah jejak sampai saat penandaan. Awalnya tidak ada yang tercentang.
- Kalau dua bug tampak di bagian yang sama, misalnya total, aturan dan kejadian pilihan pemain menentukan bug mana yang dilaporkan.
- Kupon di bawah Rp100.000 ditolak. Kalau subtotal turun setelah kupon dipakai, potongannya menjadi 0 dan kembali saat subtotalnya cukup lagi. Potongan tidak pernah melebihi subtotal.
- Tombol - berhenti di 1; barang dihapus dengan "Hapus". Keranjang kosong berarti ongkir dan total 0.
- Ringkasan pesanan terakhir hilang saat pemain memasukkan barang untuk pesanan baru.
- Tindakan yang tidak mungkin, misalnya menghapus barang yang tidak ada, diabaikan. Dengan begitu langkah pilihan pemain selalu bisa dimainkan ulang.

Pilihan "yang terjadi" menampilkan paling sedikit empat pernyataan untuk bagian yang ditandai, termasuk pengecoh.

"Mulai ulang toko" mengosongkan toko dan jejaknya, tetapi temuan dan skor tetap. Game bertanya dulu sebelum mengosongkannya. **(usulan)** Jejak dibatasi 200 tindakan; setelah itu pemain diminta memulai ulang toko.

## Skor (angkanya usulan)

- Ringan 10, sedang 20, berat 30. Nilai penuhnya 230.
- Tiap langkah berlebih, yaitu langkah yang bisa dibuang tanpa menghilangkan bug-nya, mengurangi 2, paling banyak setengah nilai bug itu.
- Petunjuk mengurangi 5 dari bug yang bersangkutan. Tiap bug punya satu petunjuk, dan urutannya dari yang mudah.
- Laporan yang ditolak mengurangi 5. Melaporkan bug yang sama lagi tidak mengurangi nilai.
- Nilai tiap bug dan skor total tidak pernah di bawah 0. Laporan yang ditolak saat skor sudah 0 tidak menjadi utang.
- Waktu hanya ditampilkan dan tidak memengaruhi skor. Hitungannya berhenti saat tab tidak terlihat.

Tingkat kesulitan dan keparahan sengaja dipisah, karena bug yang mudah ditemukan belum tentu ringan.

## Alur permainan

- **Bug pertama dipandu:** tambahkan Payung Lipat, bandingkan namanya, tandai, lalu lapor. Panduan bisa dilewati.
- **Selesai** saat sepuluh bug ditemukan atau pemain menekan "Selesai" dan mengonfirmasi, karena halaman hasil membuka semua jawaban.
- **Laporan** disalin sebagai Markdown: judul, keparahan, langkah, hasil yang seharusnya, dan hasil yang terjadi.
- **Kemajuan tersimpan** di browser. Kalau penyimpanan ditolak atau isinya rusak, permainan tetap bisa dimulai dari awal.

## Tampilan dan akses

- **Arah yang dipilih Ravelino (2026-12-27): senter dan toples.** Toko putih di atas latar ungu cerah, dengan merah jambu hanya untuk menandai. "Nyalakan senter" meredupkan halaman; cahaya mengikuti kursor dan menyebut nama bagian yang disorot. Setelah laporan diterima, bug melompat dari tempatnya dan terbang ke toples.
- Di layar sentuh, cahaya mengikuti jari yang digeser dan berada sedikit di atasnya. Menggeser ke tepi menggulir toko; dua jari menggulir seperti biasa. Ketukan pada cahaya menandai.
- Contoh lain yang tidak dipilih: lembar stiker, pena merah, senter UV saja, dan jaring dengan toples.
- Bekerja mulai lebar 360 px, bisa dimainkan dengan papan ketik saja, dan animasi mati untuk `prefers-reduced-motion`.
- Bahasa mengikuti `?lang=en` atau `?lang=id`, lalu pilihan terakhir, lalu bahasa browser.

## Pilihan teknis (keputusan saya)

React, TypeScript, Vite, Vitest, dan Playwright, sama seperti Antre. Situsnya statis di GitHub Pages, jadi tidak ada biaya server. Repo tersendiri bernama `BugHunt`.

Setiap bug punya tes yang lolos di toko sehat dan gagal di toko rusak. Daftarnya ditampilkan di README supaya perekrut bisa melihatnya.

## Di luar versi pertama

Akun, papan skor online, pembuat level, laporan dinilai AI, dan bug tampilan yang hanya muncul di layar kecil. Yang terakhir sempat saya sebut saat menawarkan ide; saya tunda karena sebagian pemain hanya punya satu ukuran layar.
