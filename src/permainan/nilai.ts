import { type IdAturan, cariBug, daftarBug, langkahTersingkat, tampak } from '../toko/bug'
import type { Aksi, Bidang, IdBug } from '../toko/toko'

/** Kejadian yang tidak pernah ada di toko, sebagai pilihan pengecoh. */
export const kecohan = {
  nama: ['kecoh-nama-harga', 'kecoh-nama-hilang', 'kecoh-nama-tertukar'],
  katalog: ['kecoh-katalog-hilang', 'kecoh-katalog-ganda'],
  lencana: ['kecoh-lencana-nol', 'kecoh-lencana-lebih', 'kecoh-lencana-tetap'],
  jumlah: ['kecoh-jumlah-hilang', 'kecoh-jumlah-nol', 'kecoh-jumlah-dobel'],
  stok: ['kecoh-stok-tetap', 'kecoh-stok-naik', 'kecoh-stok-semua'],
  subtotal: ['kecoh-hitung-bulat', 'kecoh-hitung-kurang', 'kecoh-hitung-lama'],
  potongan: ['kecoh-potongan-minimum'],
  ongkir: ['kecoh-ongkir-dobel', 'kecoh-ongkir-hilang', 'kecoh-ongkir-potongan'],
  total: ['kecoh-ongkir-dobel', 'kecoh-potongan-minimum'],
  pesanan: ['kecoh-pesanan-hilang', 'kecoh-pesanan-total', 'kecoh-pesanan-kosong'],
} as const satisfies Record<Bidang, readonly `kecoh-${string}`[]>

export type IdKecoh = (typeof kecohan)[Bidang][number]
export type IdKejadian = IdBug | IdKecoh

/** `jejak` adalah jejak saat bagian itu ditandai; `langkah` adalah nomor tindakan yang dipilih. */
export type Laporan = { bidang: Bidang; aturan: IdAturan; kejadian: IdKejadian; jejak: Aksi[]; langkah: number[] }

export type Putusan =
  | { hasil: 'diterima'; bug: IdBug }
  | { hasil: 'sudah'; bug: IdBug }
  | { hasil: 'ditolak'; alasan: 'sesuai-aturan' | 'penjelasan' | 'langkah' }

/** Tindakan yang dipilih pemain, menurut urutan jejaknya. */
export const langkahTerpilih = (l: Laporan): Aksi[] => l.jejak.filter((_, i) => l.langkah.includes(i))

export function nilai(l: Laporan, ditemukan: readonly IdBug[]): Putusan {
  const terlihat = daftarBug.filter((b) => tampak(b.id, l.jejak, l.bidang))
  if (!terlihat.length) return { hasil: 'ditolak', alasan: 'sesuai-aturan' }
  const bug = terlihat.find((b) => b.id === l.kejadian && b.aturan === l.aturan)?.id
  if (!bug) return { hasil: 'ditolak', alasan: 'penjelasan' }
  if (ditemukan.includes(bug)) return { hasil: 'sudah', bug }
  if (!tampak(bug, langkahTerpilih(l), l.bidang)) return { hasil: 'ditolak', alasan: 'langkah' }
  return { hasil: 'diterima', bug }
}

export const POIN = { ringan: 10, sedang: 20, berat: 30 } as const
export const POTONG_LANGKAH = 2
export const POTONG_PETUNJUK = 5
export const POTONG_TOLAK = 5

export function poin(id: IdBug, bidang: Bidang, jumlahLangkah: number, petunjuk: boolean): number {
  const penuh = POIN[cariBug(id).keparahan]
  const lebih = Math.max(0, jumlahLangkah - langkahTersingkat(id, bidang))
  const boros = Math.min(penuh / 2, lebih * POTONG_LANGKAH)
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
