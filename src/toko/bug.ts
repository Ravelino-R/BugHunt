import { type Aksi, type Bidang, type IdBarang, type IdBug, jalankan, lihat } from './toko'

export type IdAturan =
  | 'nama' | 'cari' | 'urut' | 'lencana' | 'stok' | 'ongkir' | 'potongan'
  | 'kupon-sekali' | 'kupon-baru' | 'hp' | 'total' | 'kosong'

export type Bug = {
  id: IdBug
  aturan: IdAturan
  bidang: Bidang[]
  tingkat: 'mudah' | 'sedang' | 'sulit'
  keparahan: 'ringan' | 'sedang' | 'berat'
  langkah: number
}

export const daftarBug: Bug[] = [
  { id: 'salah-ketik', aturan: 'nama', bidang: ['nama'], tingkat: 'mudah', keparahan: 'ringan', langkah: 1 },
  { id: 'cari-huruf', aturan: 'cari', bidang: ['katalog'], tingkat: 'mudah', keparahan: 'sedang', langkah: 1 },
  { id: 'lencana', aturan: 'lencana', bidang: ['lencana'], tingkat: 'mudah', keparahan: 'ringan', langkah: 2 },
  { id: 'urut-teks', aturan: 'urut', bidang: ['katalog'], tingkat: 'sedang', keparahan: 'sedang', langkah: 1 },
  { id: 'ongkir-batas', aturan: 'ongkir', bidang: ['ongkir', 'total'], tingkat: 'sedang', keparahan: 'berat', langkah: 3 },
  { id: 'nomor-hp', aturan: 'hp', bidang: ['pesanan'], tingkat: 'sedang', keparahan: 'sedang', langkah: 3 },
  { id: 'potongan-basi', aturan: 'potongan', bidang: ['potongan', 'total'], tingkat: 'sedang', keparahan: 'berat', langkah: 3 },
  { id: 'kupon-dobel', aturan: 'kupon-sekali', bidang: ['potongan', 'total'], tingkat: 'sulit', keparahan: 'berat', langkah: 3 },
  { id: 'stok-minus', aturan: 'stok', bidang: ['jumlah', 'stok', 'subtotal', 'total'], tingkat: 'sulit', keparahan: 'berat', langkah: 2 },
  { id: 'kupon-terbawa', aturan: 'kupon-baru', bidang: ['potongan', 'total'], tingkat: 'sulit', keparahan: 'berat', langkah: 5 },
]

export const semuaBug: ReadonlySet<IdBug> = new Set(daftarBug.map((b) => b.id))

export const cariBug = (id: IdBug): Bug => daftarBug.find((b) => b.id === id)!

/** Isi satu bagian toko. Dengan `barang`, hanya baris barang itu yang dilihat. */
function isiBagian(jejak: readonly Aksi[], bug: ReadonlySet<IdBug>, bidang: Bidang, barang?: IdBarang): string {
  const v = lihat(jalankan(jejak, bug), bug)
  if (barang && (bidang === 'nama' || bidang === 'jumlah')) return JSON.stringify(v[bidang].find((x) => x.id === barang) ?? null)
  if (barang && bidang === 'stok') return JSON.stringify(v.stok[barang])
  return JSON.stringify(v[bidang])
}

/** Apakah bug ini terlihat di `bidang` setelah jejak dijalankan. */
export function tampak(id: IdBug, jejak: readonly Aksi[], bidang: Bidang, barang?: IdBarang): boolean {
  if (!cariBug(id).bidang.includes(bidang)) return false
  const k = jalankan(jejak, semuaBug)
  // Tiga bug ini dilihat dari keadaan tokonya. Tanpa bug itu, tindakan sesudahnya
  // berjalan lain, jadi perbandingan di bawah bisa menuduh bagian yang sudah benar.
  if (id === 'nomor-hp') return k.pesanan !== null && !/^\d{10,13}$/.test(k.pesanan.hp)
  if (id === 'stok-minus') {
    if (bidang === 'stok') return barang ? k.stok[barang] < 0 : Object.values(k.stok).some((n) => n < 0)
    return k.keranjang.some((x) => x.jumlah > k.stok[x.id] && (bidang !== 'jumlah' || !barang || x.id === barang))
  }
  // Potongan yang terbawa tetap salah walaupun angkanya kebetulan sama dengan kupon baru.
  if (id === 'kupon-terbawa' && k.kupon?.terbawa && k.keranjang.length) return true
  // Selain itu: apakah bagian ini berbeda dari toko yang sama tanpa bug ini?
  const tanpa = new Set([...semuaBug].filter((x) => x !== id))
  return isiBagian(jejak, semuaBug, bidang, barang) !== isiBagian(jejak, tanpa, bidang, barang)
}

// Pesanan dengan nomor yang salah tetap jadi, supaya pesanan berikutnya bisa dibandingkan.
const pembanding: ReadonlySet<IdBug> = new Set(['nomor-hp'])

/** Apakah `bidang` berbeda dari toko sehat, apa pun penyebabnya. */
export const menyimpang = (jejak: readonly Aksi[], bidang: Bidang, barang?: IdBarang): boolean =>
  isiBagian(jejak, semuaBug, bidang, barang) !== isiBagian(jejak, pembanding, bidang, barang)
