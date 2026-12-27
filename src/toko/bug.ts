import { type Aksi, type Bidang, type IdBug, jalankan, lihat } from './toko'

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

/** Apakah bug ini mengubah `bidang` setelah jejak dijalankan, dibanding toko yang sama tanpa bug ini. */
export function tampak(id: IdBug, jejak: readonly Aksi[], bidang: Bidang): boolean {
  if (!cariBug(id).bidang.includes(bidang)) return false
  const tanpa = new Set([...semuaBug].filter((b) => b !== id))
  const nilai = (bug: ReadonlySet<IdBug>) => JSON.stringify(lihat(jalankan(jejak, bug), bug)[bidang])
  return nilai(semuaBug) !== nilai(tanpa)
}

/** Stok baru berkurang setelah pesanan dibuat, jadi menandai angka stok butuh dua langkah lagi. */
export const langkahTersingkat = (id: IdBug, bidang: Bidang): number =>
  id === 'stok-minus' && bidang === 'stok' ? 4 : cariBug(id).langkah
