import { type IdAturan, cariBug, daftarBug, menyimpang, tampak } from '../toko/bug'
import type { Aksi, Bidang, IdBarang, IdBug } from '../toko/toko'

/** Kejadian yang tidak pernah ada di toko, sebagai pilihan pengecoh. */
export const kecohan = {
  nama: ['kecoh-nama-harga', 'kecoh-nama-hilang', 'kecoh-nama-tertukar'],
  katalog: ['kecoh-katalog-hilang', 'kecoh-katalog-ganda'],
  lencana: ['kecoh-lencana-nol', 'kecoh-lencana-lebih', 'kecoh-lencana-tetap'],
  jumlah: ['kecoh-jumlah-hilang', 'kecoh-jumlah-nol', 'kecoh-jumlah-dobel'],
  stok: ['kecoh-stok-tetap', 'kecoh-stok-naik', 'kecoh-stok-semua'],
  subtotal: ['kecoh-hitung-bulat', 'kecoh-hitung-kurang', 'kecoh-hitung-lama'],
  potongan: ['kecoh-potongan-lebih'],
  ongkir: ['kecoh-ongkir-dobel', 'kecoh-ongkir-hilang', 'kecoh-ongkir-potongan'],
  total: ['kecoh-ongkir-dobel', 'kecoh-potongan-lebih'],
  pesanan: ['kecoh-pesanan-hilang', 'kecoh-pesanan-total', 'kecoh-pesanan-kosong'],
} as const satisfies Record<Bidang, readonly `kecoh-${string}`[]>

export type IdKecoh = (typeof kecohan)[Bidang][number]
export type IdKejadian = IdBug | IdKecoh

export type Laporan = {
  bidang: Bidang
  /** Barang yang ditandai, untuk bagian yang ada di tiap barang. */
  barang?: IdBarang
  aturan: IdAturan
  kejadian: IdKejadian
  /** Jejak saat bagian itu ditandai. */
  jejak: Aksi[]
  /** Nomor tindakan yang dipilih. */
  langkah: number[]
}

export type Putusan =
  | { hasil: 'diterima'; bug: IdBug }
  | { hasil: 'sudah'; bug: IdBug }
  | { hasil: 'ditolak'; alasan: 'sesuai-aturan' | 'akibat' | 'penjelasan' | 'langkah'; potong?: number }

/** Tindakan yang dipilih pemain, menurut urutan jejaknya. */
export const langkahTerpilih = (l: Laporan): Aksi[] => l.jejak.filter((_, i) => l.langkah.includes(i))

export function nilai(l: Laporan, ditemukan: readonly IdBug[]): Putusan {
  const terlihat = daftarBug.filter((b) => tampak(b.id, l.jejak, l.bidang, l.barang))
  if (!terlihat.length) return { hasil: 'ditolak', alasan: menyimpang(l.jejak, l.bidang, l.barang) ? 'akibat' : 'sesuai-aturan' }
  const bug = terlihat.find((b) => b.id === l.kejadian && b.aturan === l.aturan)?.id
  if (!bug) return { hasil: 'ditolak', alasan: 'penjelasan' }
  if (ditemukan.includes(bug)) return { hasil: 'sudah', bug }
  if (!tampak(bug, langkahTerpilih(l), l.bidang, l.barang)) return { hasil: 'ditolak', alasan: 'langkah' }
  return { hasil: 'diterima', bug }
}

export const POIN = { ringan: 10, sedang: 20, berat: 30 } as const
export const POTONG_LANGKAH = 2
export const POTONG_PETUNJUK = 5
export const POTONG_TOLAK = 5

/** Langkah pilihan pemain yang bisa dibuang satu per satu tanpa menghilangkan bug-nya. */
function langkahBerlebih(id: IdBug, l: Laporan): number {
  const semua = langkahTerpilih(l)
  let perlu = semua
  for (let i = perlu.length - 1; i >= 0; i--) {
    const tanpa = perlu.filter((_, n) => n !== i)
    if (tampak(id, tanpa, l.bidang, l.barang)) perlu = tanpa
  }
  return semua.length - perlu.length
}

export function poin(id: IdBug, l: Laporan, petunjuk: boolean): number {
  const penuh = POIN[cariBug(id).keparahan]
  const boros = Math.min(penuh / 2, langkahBerlebih(id, l) * POTONG_LANGKAH)
  return Math.max(0, penuh - boros - (petunjuk ? POTONG_PETUNJUK : 0))
}

// Urutannya tetap tetapi acak di mata pemain, supaya letak jawaban tidak bisa ditebak.
function acak(teks: string): number {
  let h = 2166136261
  for (const c of teks) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}

export function pilihanKejadian(bidang: Bidang): IdKejadian[] {
  const milik = daftarBug.filter((b) => b.bidang.includes(bidang)).map((b) => b.id)
  return [...milik, ...kecohan[bidang]].sort((x, y) => acak(bidang + x) - acak(bidang + y))
}
