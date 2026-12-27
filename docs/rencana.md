# Rencana Kerja Cari Bug

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Game browser tempat pemain menguji toko yang sengaja rusak, menandai sepuluh bug, dan menyusun laporan yang bisa diulang.

**Architecture:** Toko adalah fungsi murni: `jalankan(jejak, bug)` menghitung keadaannya dari daftar tindakan. Bug dianggap tampak kalau tampilan toko dengan semua bug berbeda dari tampilan tanpa bug itu, dan fungsi yang sama dipakai untuk memainkan ulang langkah pemain. React hanya menggambar hasilnya dan menyimpan jejak di `localStorage`.

**Tech Stack:** React 19, TypeScript 7, Vite 8, Vitest 5, Playwright. Versinya sama dengan `../Antre/web/package.json`.

**Spec:** `docs/rancangan.md`

## Global Constraints

- Akar repo adalah `CariBug/` (repo git sendiri, tanpa folder `web/`). `base` Vite: `/CariBug/`.
- Node: awali perintah dengan `fnm exec --using=default`, dan pakai `npm.cmd` atau `npx.cmd`. CI memakai Node 26.
- Nama fungsi, file, dan tes berbahasa Indonesia. Semua teks layar ada dalam bahasa Indonesia dan Inggris.
- `src/toko/` dan `src/permainan/` tidak mengimpor React dan tidak membaca jam, bahasa, atau `localStorage`, kecuali `simpanan.ts`.
- Nama barang, harga, stok, aturan, bug, tingkat, keparahan, dan langkah tersingkat disalin persis dari tabel di spec.
- Skor: ringan 10, sedang 20, berat 30; langkah berlebih -2 (paling banyak setengah nilai); petunjuk -5; laporan ditolak -5; tidak pernah di bawah 0; penuh 230.
- Jejak paling banyak 200 tindakan.
- Bekerja mulai lebar 360 px, bisa dimainkan dengan papan ketik, dan animasi mati untuk `prefers-reduced-motion`.
- Tidak ada permintaan jaringan selain file situs sendiri. Teks dari pemain selalu tampil sebagai teks.
- Membuat repo GitHub, menerbitkan, dan mengubah portofolio dilakukan setelah Ravelino setuju.

## Review Focus

1. Bahasa diganti di tengah permainan: temuan, jejak, dan hasil pencarian tetap sama (Tugas 1 dan 4).
2. Dua bug tampak bersamaan di "total": pilihan pemain menentukan bug yang diterima (Tugas 3).
3. Simpanan rusak, berasal dari versi lain, atau ditolak browser: permainan dimulai dari awal tanpa layar kosong (Tugas 3).
4. Isian aneh di pencarian dan kupon (HTML, emoji, 500 karakter): dipangkas ke 40 karakter dan tampil sebagai teks (Tugas 1 dan 5).
5. Tombol "Kirim" ditekan dua kali cepat: satu temuan dan satu perubahan skor (Tugas 6).

## Susunan file

| File | Tanggung jawab |
|---|---|
| `src/toko/barang.ts` | Delapan barang |
| `src/toko/toko.ts` | Tindakan, keadaan, dan tampilan toko, sehat maupun rusak |
| `src/toko/bug.ts` | Data sepuluh bug dan pemeriksaan `tampak` |
| `src/permainan/nilai.ts` | Menilai laporan dan menghitung skor |
| `src/permainan/permainan.ts` | Keadaan permainan dan perubahannya |
| `src/permainan/simpanan.ts` | Baca dan tulis `localStorage` |
| `src/permainan/laporan.ts` | Laporan Markdown |
| `src/teks/` | `id.ts`, `en.ts`, `bahasa.ts` |
| `src/layar/` | `App`, `Pembuka`, `Toko`, `BukuTemuan`, `Tanda`, `FormLaporan`, `Panduan`, `Hasil` (`.tsx`) |
| `uji/` | Playwright |

Tes unit berada di samping filenya (`*.test.ts`).

---

### Tugas 1: Toko sehat

**Files:** Create `package.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `index.html`, `.gitignore`, `.gitattributes`, `src/toko/barang.ts`, `src/toko/toko.ts`. Test `src/toko/toko.test.ts`.

**Interfaces — Produces:**

```ts
// barang.ts
export type IdBarang = 'kaos' | 'topi' | 'tas' | 'botol' | 'payung' | 'kaki' | 'lampu' | 'buku'
export const barang: Record<IdBarang, { nama: { id: string; en: string }; harga: number; stok: number }>

// toko.ts
export type IdBug = 'salah-ketik' | 'cari-huruf' | 'lencana' | 'urut-teks' | 'ongkir-batas'
  | 'nomor-hp' | 'potongan-basi' | 'kupon-dobel' | 'stok-minus' | 'kupon-terbawa'
export type Aksi =
  | { j: 'cari' | 'kupon' | 'hp'; teks: string }
  | { j: 'urut'; cara: 'bawaan' | 'termurah' }
  | { j: 'tambah' | 'plus' | 'minus' | 'hapus'; id: IdBarang }
  | { j: 'bayar' }
export type Pesan = 'stok-habis' | 'kupon-salah' | 'kupon-minimum' | 'kupon-sudah' | 'kupon-dipakai'
  | 'hp-salah' | 'keranjang-kosong' | null
export type Tampak = {
  katalog: IdBarang[]
  nama: { id: IdBarang; salah: boolean }[]
  lencana: number
  jumlah: { id: IdBarang; jumlah: number }[]
  stok: Record<IdBarang, number>
  subtotal: number; potongan: number; ongkir: number; total: number
  pesanan: { total: number; hp: string } | null
}
export type Bidang = keyof Tampak
export type Keadaan // isinya bebas; hanya dibaca lewat fungsi di file ini
export const awal: () => Keadaan
export function lakukan(k: Keadaan, a: Aksi, bug: ReadonlySet<IdBug>): Keadaan // tidak mengubah k
export function lihat(k: Keadaan, bug: ReadonlySet<IdBug>): Tampak
export function pesan(k: Keadaan): Pesan // akibat tindakan terakhir
export function jalankan(jejak: readonly Aksi[], bug: ReadonlySet<IdBug>): Keadaan
```

- [ ] **Langkah 1:** `git init -b main` di `CariBug/`. Salin konfigurasi dari `../Antre/web`, tanpa `uqr`, `embedded-postgres`, skrip `lokal`, dan pemeriksaan `VITE_API`. Jalankan `npm.cmd install`. Hasil: selesai tanpa galat.
- [ ] **Langkah 2: tulis tes yang gagal.** `const sehat = new Set<IdBug>()`, dan `t(...jejak)` = `lihat(jalankan(jejak, sehat), sehat)`.

| Tes | Yang diperiksa |
|---|---|
| pencarian mengabaikan huruf besar | `cari 'kaos'` dan `cari 'KAOS'` memberi `['kaos']` |
| pencarian mengenal dua bahasa | `cari 'umbrella'` dan `cari 'payung'` memberi `['payung']` |
| pencarian aneh aman | 500 karakter, `<b>`, dan emoji memberi `[]` tanpa galat |
| termurah | `['kaki','buku','topi','botol','kaos','payung','lampu','tas']` |
| lencana | kaos dua kali memberi 2 |
| stok ditahan | `tambah lampu` dua kali, dan `tambah` lalu `plus`, sama-sama memberi jumlah 1 dan pesan `stok-habis` |
| minus berhenti di 1 | `tambah kaos, minus kaos` memberi jumlah 1 |
| ongkir | keranjang kosong 0; kaos+payung+botol+buku (180.000) 15.000; tas+topi+botol (200.000) 0 |
| kupon minimum | kaos (50.000) ditolak `kupon-minimum`; dua kaos (100.000) memberi potongan 10.000 |
| potongan mengikuti isi | `tas, HEMAT10, tambah kaos` memberi 17.000 dan total 168.000 |
| potongan di bawah minimum | `tas, tambah kaos, HEMAT10, hapus tas` memberi 0; `tambah tas` lagi memberi 17.000 |
| kupon sekali | `tas, HEMAT10, hemat10` memberi 12.000 dan pesan `kupon-sudah` |
| nomor HP | 9 angka, 14 angka, dan `abcdefghijk` memberi `hp-salah`; 10 dan 13 angka diterima |
| setelah bayar | keranjang kosong, kupon hilang, stok tas 1, `pesanan.total` 123.000 untuk tas dengan HEMAT10 |
| pesanan baru | `tambah` setelah bayar membuat `pesanan` `null` |
| tindakan mustahil | `plus`, `minus`, `hapus`, dan `bayar` pada toko kosong tidak menimbulkan galat |

- [ ] **Langkah 3:** `npx.cmd vitest run src/toko`. Hasil: FAIL, modul belum ada.
- [ ] **Langkah 4:** Tulis kedua file. `teks` dipotong ke 40 karakter di `lakukan`. Parameter `bug` sudah ada, tetapi belum dipakai.
- [ ] **Langkah 5:** Jalankan lagi. Hasil: PASS.
- [ ] **Langkah 6:** Commit `toko sehat dengan aturannya`.

### Tugas 2: Sepuluh bug

**Files:** Create `src/toko/bug.ts`. Modify `src/toko/toko.ts`. Test `src/toko/bug.test.ts`.

**Interfaces — Consumes:** semua dari Tugas 1. **Produces:**

```ts
export type IdAturan = 'nama' | 'cari' | 'urut' | 'lencana' | 'stok' | 'ongkir' | 'potongan'
  | 'kupon-sekali' | 'kupon-baru' | 'hp' | 'total' | 'kosong'
export type Bug = { id: IdBug; aturan: IdAturan; bidang: Bidang[]
  tingkat: 'mudah' | 'sedang' | 'sulit'; keparahan: 'ringan' | 'sedang' | 'berat'; langkah: number }
export const daftarBug: Bug[] // urutan sama dengan tabel spec
export const semuaBug: ReadonlySet<IdBug>
export function tampak(bug: IdBug, jejak: readonly Aksi[], bidang: Bidang): boolean
export function langkahTersingkat(bug: IdBug, bidang: Bidang): number // 4 untuk stok-minus di 'stok'
```

`tampak` bernilai benar kalau `bidang` termasuk milik bug itu, dan nilainya berbeda antara toko dengan `semuaBug` dan toko dengan `semuaBug` tanpa bug itu. Bandingkan dengan `JSON.stringify`.

Perilaku rusak di `toko.ts`:

| Bug | Perubahan |
|---|---|
| `salah-ketik` | `nama[].salah` benar untuk `payung` |
| `cari-huruf` | pencocokan memakai huruf apa adanya |
| `lencana` | menghitung jenis barang |
| `urut-teks` | harga dibandingkan sebagai teks |
| `ongkir-batas` | gratis hanya kalau subtotal > 200.000 |
| `nomor-hp` | hanya panjang 10 sampai 13 yang diperiksa |
| `potongan-basi` | potongan memakai nilai saat kupon dipakai |
| `kupon-dobel` | kupon kedua diterima kalau hurufnya berbeda dari yang pertama, paling banyak dua kali |
| `stok-minus` | `plus` tidak memeriksa stok; `tambah` tetap memeriksa |
| `kupon-terbawa` | `bayar` tidak menghapus kupon |

- [ ] **Langkah 1: tulis tes yang gagal.** Untuk tiap bug, jejak contoh ini membuat `tampak(...)` benar di bagian pertamanya, dan `lihat` toko sehat memenuhi aturannya:

| Bug | Jejak contoh |
|---|---|
| `salah-ketik` | tambah payung |
| `cari-huruf` | cari `kaos` |
| `lencana` | tambah kaos, tambah kaos |
| `urut-teks` | urut termurah |
| `ongkir-batas` | tambah tas, topi, botol |
| `nomor-hp` | tambah kaos, hp `abcdefghijk`, bayar |
| `potongan-basi` | tambah tas, HEMAT10, tambah kaos |
| `kupon-dobel` | tambah tas, HEMAT10, hemat10 |
| `stok-minus` | tambah lampu, plus lampu |
| `kupon-terbawa` | tambah tas, HEMAT10, hp `081234567890`, bayar, tambah kaos |

  Tes lain:
  - `tampak('kupon-dobel', [tas, HEMAT10, HEMAT10], 'potongan')` salah.
  - `tampak('ongkir-batas', [tas, payung], 'ongkir')` salah.
  - Setelah `lampu, plus, hp, bayar`, stok lampu -1 dan `tampak('stok-minus', …, 'stok')` benar.
  - **Langkah tersingkat:** telusuri semua urutan tindakan dari yang terpendek sampai kedalaman 5, dan lewati gabungan keadaan yang sudah pernah ditemui. Tindakannya: `tambah`, `plus`, `minus`, `hapus` untuk semua barang, HEMAT10, hemat10, hp `081234567890`, hp `abcdefghijk`, bayar, cari `kaos`, dan urut termurah. Kedalaman pertama tiap bug harus sama dengan `langkah`: 1, 1, 2, 1, 3, 3, 3, 3, 2, 5 menurut urutan `daftarBug`. Beri batas waktu tes 120 detik.
- [ ] **Langkah 2:** `npx.cmd vitest run src/toko`. Hasil: FAIL, `bug.ts` belum ada.
- [ ] **Langkah 3:** Tulis `bug.ts` dan perilaku rusaknya.
- [ ] **Langkah 4:** Jalankan lagi. Hasil: PASS, termasuk semua tes Tugas 1.
- [ ] **Langkah 5:** Commit `sepuluh bug dan pembuktiannya`.

### Tugas 3: Penilaian dan permainan

**Files:** Create `src/permainan/nilai.ts`, `permainan.ts`, `simpanan.ts`. Test di sampingnya.

**Interfaces — Consumes:** `tampak`, `daftarBug`, `langkahTersingkat`, `Aksi`, `Bidang`. **Produces:**

```ts
// nilai.ts
export type IdKejadian = IdBug | `kecoh-${string}`
export type Laporan = { bidang: Bidang; aturan: IdAturan; kejadian: IdKejadian
  jejak: Aksi[]; langkah: number[] } // jejak saat ditandai; langkah = indeks yang dipilih
export type Putusan = { hasil: 'diterima'; bug: IdBug }
  | { hasil: 'sudah'; bug: IdBug }
  | { hasil: 'ditolak'; alasan: 'sesuai-aturan' | 'penjelasan' | 'langkah' }
export function nilai(l: Laporan, ditemukan: readonly IdBug[]): Putusan
export function poin(bug: IdBug, bidang: Bidang, jumlahLangkah: number, petunjuk: boolean): number
export function pilihanKejadian(bidang: Bidang): IdKejadian[] // paling sedikit 4

// permainan.ts
export type Temuan = { bug: IdBug; laporan: Laporan; poin: number }
export type Permainan = { tahap: 'pembuka' | 'main' | 'hasil'; jejak: Aksi[]; temuan: Temuan[]
  petunjuk: IdBug[]; ditolak: number; detik: number; panduan: boolean; putusan: Putusan | null }
export type Perintah = { p: 'mulai' | 'ulang-toko' | 'petunjuk' | 'lewati-panduan' | 'selesai' | 'main-lagi' | 'detik' }
  | { p: 'aksi'; aksi: Aksi } | { p: 'lapor'; laporan: Laporan }
export const baru: () => Permainan
export function ubah(s: Permainan, p: Perintah): Permainan
export function skor(s: Permainan): number

// simpanan.ts — kunci 'caribug:v1'
export function baca(): Permainan // baru() kalau kosong, rusak, atau ditolak
export function tulis(s: Permainan): void // diam kalau ditolak
```

Urutan `nilai`: tidak ada bug yang tampak di `bidang` → `sesuai-aturan`; tidak ada yang cocok dengan `aturan` dan `kejadian` → `penjelasan`; bug itu sudah ditemukan → `sudah`; langkah pilihan tidak membuat bug `tampak` → `langkah`; selain itu `diterima`.

- [ ] **Langkah 1: tulis tes yang gagal.**

| Tes | Yang diperiksa |
|---|---|
| sepuluh laporan benar | jejak contoh Tugas 2 dengan semua langkah diterima, dan skornya 230 |
| toko yang benar ditandai | tambah kaos, tandai `ongkir`: `sesuai-aturan` |
| penjelasan salah | potongan basi dilaporkan sebagai `kupon-dobel`: `penjelasan` |
| dua bug di total | tas, HEMAT10, topi, botol (subtotal 200.000): `ongkir-batas` dan `potongan-basi` sama-sama bisa diterima di `total` |
| langkah kurang | `kupon-dobel` tanpa kupon kedua: `langkah` |
| langkah kosong | `langkah` |
| laporan ulang | `sudah`, skor tetap |
| poin | berat, tersingkat 30; lebih 3 langkah 24; lebih 20 langkah 15; ringan, lebih 20 langkah, dan petunjuk 0 |
| stok ditandai | `stok-minus` di `stok` dengan 4 langkah bernilai 30 |
| skor tidak minus | satu laporan ditolak di awal: 0 |
| petunjuk | menunjuk bug pertama di `daftarBug` yang belum ditemukan; menekan lagi tidak menambah selama bug itu belum ditemukan |
| batas jejak | tindakan ke-201 diabaikan |
| ulang toko | jejak kosong; temuan, petunjuk, dan `ditolak` tetap |
| temuan kesepuluh | `tahap` menjadi `hasil` |
| pilihan kejadian | tiap bidang memberi 4 atau lebih, memuat semua bug bidang itu, dan urutannya tetap |
| simpanan | tulis lalu baca sama; `'{'`, `'null'`, `'{"tahap":1}'`, id bug tak dikenal, dan `localStorage` yang melempar galat memberi `baru()` |

- [ ] **Langkah 2:** `npx.cmd vitest run src/permainan`. Hasil: FAIL.
- [ ] **Langkah 3:** Tulis ketiga file. Kejadian pengecoh: `kecoh-nama-harga`, `kecoh-nama-hilang`, `kecoh-katalog-kosong`, `kecoh-katalog-ganda`, `kecoh-lencana-nol`, `kecoh-lencana-lebih`, `kecoh-jumlah-hilang`, `kecoh-jumlah-nol`, `kecoh-stok-tetap`, `kecoh-hitung-bulat`, `kecoh-hitung-kurang`, `kecoh-ongkir-dobel`, `kecoh-pesanan-hilang`, `kecoh-pesanan-total`. Tiap bidang memakai yang masuk akal sampai pilihannya paling sedikit empat; tambah dengan pola nama yang sama kalau kurang. Urutkan menurut abjad id supaya letak jawaban tidak berpola.
- [ ] **Langkah 4:** Jalankan lagi. Hasil: PASS.
- [ ] **Langkah 5:** Commit `penilaian laporan dan skor`.

### Tugas 4: Teks dua bahasa dan laporan Markdown

**Files:** Create `src/teks/id.ts`, `en.ts`, `bahasa.ts`, `src/permainan/laporan.ts`. Test `src/teks/teks.test.ts`, `src/permainan/laporan.test.ts`.

**Interfaces — Consumes:** tipe dari Tugas 1 sampai 3. **Produces:**

```ts
export type Bahasa = 'id' | 'en'
export type Teks // bentuk id.ts; en.ts memakai `satisfies Teks`
export const teks: Record<Bahasa, Teks>
export function pilihBahasa(search: string, tersimpan: string | null, browser: string): Bahasa
export function tulisAksi(a: Aksi, b: Bahasa): string
export function rupiah(n: number, b: Bahasa): string // 'Rp50.000' / 'Rp50,000'
export function namaDiKeranjang(id: IdBarang, salah: boolean, b: Bahasa): string
export function laporanMarkdown(temuan: readonly Temuan[], b: Bahasa): string
```

`Teks` memuat `aturan` per `IdAturan` (salinan persis dari spec untuk Indonesia), `kejadian` per `IdKejadian`, `petunjuk` dan `penjelasan` per `IdBug`, `pesan` per `Pesan`, dan teks layar. Petunjuk menyebut tempat yang perlu diuji tanpa menyebut bugnya, misalnya "Coba belanja yang subtotalnya tepat di batas gratis ongkir."

- [ ] **Langkah 1: tulis tes yang gagal.** `namaDiKeranjang('payung', true, …)` memberi "Payung Lpiat" dan "Fodling Umbrella". `pilihBahasa` mengikuti urutan alamat, simpanan, browser, dan nilai tak dikenal dilewati. Kunci `id` dan `en` sama di semua tingkat, tanpa teks kosong. `laporanMarkdown` untuk satu temuan memuat judul, keparahan, langkah bernomor yang dipilih saja, hasil yang seharusnya, dan hasil yang terjadi, dalam urutan itu; karakter Markdown dan baris baru dari isian pemain tidak mengubah susunannya.
- [ ] **Langkah 2:** `npx.cmd vitest run`. Hasil: FAIL di dua file baru.
- [ ] **Langkah 3:** Tulis keempat file. Bahasa disimpan di kunci `caribug:bahasa`, terpisah dari permainan.
- [ ] **Langkah 4:** Jalankan lagi. Hasil: PASS.
- [ ] **Langkah 5:** Commit `teks dua bahasa dan laporan`.

### Tugas 5: Arah tampilan dan layar toko

**Files:** Create `src/main.tsx`, `src/layar/App.tsx`, `Pembuka.tsx`, `Toko.tsx`, `BukuTemuan.tsx`, `src/gaya.css`, `playwright.config.ts`. Test `uji/toko.spec.ts`.

**Interfaces — Produces:** `<Toko tampak pesan bahasa menandai onAksi onTandai>`, dengan `onTandai(bidang: Bidang)` dipakai Tugas 6. `App` memegang `Permainan` lewat `useReducer(ubah, undefined, baca)`.

- [ ] **Langkah 1: berhenti untuk keputusan Ravelino.** Buat dua contoh halaman statis yang berbeda arah, untuk layar 1440 px dan 390 px, lalu minta satu dipilih. Keduanya harus membedakan toko dari alat QA dengan jelas. Jangan lanjut sebelum ada jawaban, dan catat pilihannya di spec.
- [ ] **Langkah 2: tulis tes Playwright yang gagal.** Mulai, cari `Kaos`, tambah ke keranjang, pakai kupon, isi nomor, bayar, dan ringkasan pesanan tampil. Muat ulang halaman: toko dan jejak tetap. Ganti bahasa: isi keranjang tetap. Cari `<img src=x onerror=alert(1)>`: tidak ada elemen `img` baru. Pada lebar 360 px, tidak ada gulir mendatar dan bilah buku temuan bisa dibuka.
- [ ] **Langkah 3:** `npx.cmd playwright test`. Hasil: FAIL.
- [ ] **Langkah 4:** Tulis layarnya. Pencarian, kupon, dan nomor HP menjadi satu tindakan saat Enter atau tombolnya ditekan, bukan per huruf. "Bayar" mengirim isian nomor HP yang belum tersimpan lebih dulu. `detik` bertambah hanya saat `document.visibilityState` adalah `visible`. Saat jejak mencapai 200, muncul ajakan "Mulai ulang toko".
- [ ] **Langkah 5:** Jalankan lagi, lalu `npm.cmd run build`. Hasil: PASS dan build selesai.
- [ ] **Langkah 6:** Commit `layar toko dan buku temuan`.

### Tugas 6: Menandai dan melapor

**Files:** Create `src/layar/Tanda.tsx`, `FormLaporan.tsx`. Modify `App.tsx`, `Toko.tsx`, `BukuTemuan.tsx`, `gaya.css`. Test `uji/lapor.spec.ts`.

**Interfaces — Consumes:** `onTandai`, `pilihanKejadian`, `Laporan`, `tulisAksi`. **Produces:** `<Tanda bidang aktif onPilih>` membungkus tiap bagian toko; saat `aktif`, bagian itu menjadi satu tombol dan isinya `inert`.

- [ ] **Langkah 1: tulis tes yang gagal.**
  - Laporan `lencana` yang benar diterima, dan buku temuan menjadi 1 / 10.
  - Laporan ditolak menampilkan alasannya dan isian tetap ada.
  - Saat menandai, menekan "Bayar" tidak membuat pesanan. Esc membatalkan dan fokus kembali ke "Tandai bug".
  - Menekan "Kirim" dua kali cepat memberi satu temuan dan skor 10.
  - Seluruh alur satu bug selesai dengan papan ketik saja.
- [ ] **Langkah 2:** `npx.cmd playwright test uji/lapor.spec.ts`. Hasil: FAIL.
- [ ] **Langkah 3:** Tulis komponennya. Formulir memakai `<dialog>`, dan putusan diumumkan lewat `role="status"`. "Kirim" mati sampai aturan, kejadian, dan paling sedikit satu langkah dipilih.
- [ ] **Langkah 4:** Jalankan semua tes. Hasil: PASS.
- [ ] **Langkah 5:** Commit `tandai bug dan susun laporan`.

### Tugas 7: Panduan, petunjuk, dan hasil akhir

**Files:** Create `src/layar/Panduan.tsx`, `Hasil.tsx`. Modify `App.tsx`, `BukuTemuan.tsx`, `gaya.css`. Test `uji/alur.spec.ts`.

- [ ] **Langkah 1: tulis tes yang gagal.**
  - Mengikuti panduan dari "Mulai" sampai `salah-ketik` diterima, lalu panduan hilang. "Lewati" menutupnya dan tetap tertutup setelah dimuat ulang.
  - Petunjuk memberi tahu pengurangan 5 poin sebelum dibuka.
  - "Selesai" meminta konfirmasi; membatalkannya tidak membuka jawaban.
  - Sepuluh laporan benar membuka hasil dengan skor 230.
  - Hasil memisahkan yang ditemukan dan yang terlewat. "Salin laporan" mengisi papan klip dengan Markdown. Kalau papan klip ditolak, teksnya tampil untuk disalin sendiri.
  - "Main lagi" memulai dari awal.
- [ ] **Langkah 2:** `npx.cmd playwright test uji/alur.spec.ts`. Hasil: FAIL.
- [ ] **Langkah 3:** Tulis komponennya. Panduan membaca `jejak` dan `temuan`, jadi langkahnya maju menurut tindakan pemain.
- [ ] **Langkah 4:** Jalankan semua tes. Hasil: PASS.
- [ ] **Langkah 5:** Commit `panduan dan hasil akhir`.

### Tugas 8: Pemeriksaan akhir, README, dan CI

**Files:** Create `README.md`, `.github/workflows/terbitkan.yml`, `docs/gambar/`, `public/` (ikon dan gambar pratinjau tautan). Modify `index.html`.

- [ ] **Langkah 1:** Periksa layar 360, 390, 768, dan 1440 px dalam dua bahasa, dengan `prefers-reduced-motion`, dan dengan zoom 200%. Perbaiki yang terpotong atau bertumpuk.
- [ ] **Langkah 2:** Tulis README: cara main, cara menjalankan, cara temuan dinilai, dan tabel tes per tingkat. Penjelasan tiap bug berada di dalam `<details>` bertanda bocoran.
- [ ] **Langkah 3:** Tulis alur CI dengan pola Antre: `npm ci`, `npm test`, `npm run build`, Playwright, lalu GitHub Pages hanya dari `main`. Tanpa Go, database, dan `VITE_API`.
- [ ] **Langkah 4:** `npm.cmd test`, `npm.cmd run build`, `npx.cmd playwright test`. Hasil: semua PASS.
- [ ] **Langkah 5:** Commit `README dan CI`.

### Tugas 9: Terbit dan masuk portofolio

- [ ] **Langkah 1: berhenti untuk persetujuan Ravelino.** Tunjukkan game yang berjalan di komputer, lalu minta izin menerbitkannya.
- [ ] **Langkah 2:** Buat repo `Ravelino-R/CariBug`, push `main`, dan nyalakan GitHub Pages dari Actions. Hasil: CI hijau, dan `https://ravelino-r.github.io/CariBug/` bisa dimainkan sampai satu bug diterima.
- [ ] **Langkah 3:** Siapkan entri di `../WebPortofolio/src/data.js` dan `data-en.js`: bangunan `toko`, empat gambar, serta tautan situs dan kode. Jalankan tes dan build portofolio, lalu tunjukkan hasilnya.
- [ ] **Langkah 4: minta persetujuan lagi** sebelum mendorong perubahan portofolio. Setelah terbit, periksa kedua bahasa di situs aslinya.
