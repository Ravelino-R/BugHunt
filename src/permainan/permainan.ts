import { daftarBug } from '../toko/bug'
import type { Aksi, IdBug } from '../toko/toko'
import { type Laporan, POTONG_TOLAK, type Putusan, nilai, poin } from './nilai'

export type Temuan = { bug: IdBug; laporan: Laporan; poin: number }

export type Permainan = {
  tahap: 'pembuka' | 'main' | 'hasil'
  jejak: Aksi[]
  temuan: Temuan[]
  petunjuk: IdBug[]
  ditolak: number
  /** Poin yang sudah dikurangi. Penolakan saat skor 0 tidak menambahnya. */
  denda: number
  detik: number
  panduan: boolean
  putusan: Putusan | null
}

export type Perintah =
  | { p: 'mulai' | 'ulang-toko' | 'petunjuk' | 'lewati-panduan' | 'tandai' | 'selesai' | 'main-lagi' | 'detik' }
  | { p: 'aksi'; aksi: Aksi }
  | { p: 'lapor'; laporan: Laporan }

export const BATAS_JEJAK = 200
/** Menekan Bayar bisa mencatat dua tindakan: nomor HP, lalu bayar. */
export const jejakPenuh = (banyak: number) => banyak > BATAS_JEJAK - 2

export const baru = (): Permainan => ({
  tahap: 'pembuka', jejak: [], temuan: [], petunjuk: [], ditolak: 0, denda: 0, detik: 0, panduan: true, putusan: null,
})

export function ubah(s: Permainan, p: Perintah): Permainan {
  if (p.p === 'main-lagi') return baru()
  if (p.p === 'mulai') return s.tahap === 'pembuka' ? { ...s, tahap: 'main' } : s
  if (s.tahap !== 'main') return s
  switch (p.p) {
    case 'aksi':
      return s.jejak.length < BATAS_JEJAK ? { ...s, jejak: [...s.jejak, p.aksi] } : s
    case 'ulang-toko':
      return { ...s, jejak: [] }
    case 'petunjuk': {
      const bug = bugBerikutnya(s)
      return bug && !s.petunjuk.includes(bug) ? { ...s, petunjuk: [...s.petunjuk, bug] } : s
    }
    case 'lewati-panduan':
      return { ...s, panduan: false }
    case 'tandai':
      return { ...s, putusan: null }
    case 'selesai':
      return { ...s, tahap: 'hasil' }
    case 'detik':
      return { ...s, detik: s.detik + 1 }
    case 'lapor':
      return lapor(s, p.laporan)
  }
}

function lapor(s: Permainan, laporan: Laporan): Permainan {
  const putusan = nilai(laporan, s.temuan.map((t) => t.bug))
  // Yang ditandai memang salah, hanya sumbernya di bagian lain.
  if (putusan.hasil === 'ditolak' && putusan.alasan === 'akibat') return { ...s, putusan }
  if (putusan.hasil === 'ditolak') {
    const potong = Math.min(POTONG_TOLAK, skor(s))
    return { ...s, putusan: { ...putusan, potong: potong || undefined }, ditolak: s.ditolak + 1, denda: s.denda + potong }
  }
  if (putusan.hasil === 'sudah') return { ...s, putusan }
  const { bug } = putusan
  const nilaiBug = poin(bug, laporan, s.petunjuk.includes(bug))
  const temuan = [...s.temuan, { bug, laporan, poin: nilaiBug }]
  return {
    ...s,
    temuan,
    putusan,
    panduan: s.panduan && bug !== 'salah-ketik',
    tahap: temuan.length === daftarBug.length ? 'hasil' : 'main',
  }
}

/** Bug pertama yang belum ditemukan, dari yang mudah. */
export const bugBerikutnya = (s: Permainan): IdBug | undefined =>
  daftarBug.find((b) => !s.temuan.some((t) => t.bug === b.id))?.id

export const skor = (s: Permainan): number =>
  s.temuan.reduce((n, t) => n + t.poin, 0) - s.denda
