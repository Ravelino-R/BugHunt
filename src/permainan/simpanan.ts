import { idBarang } from '../toko/barang'
import { semuaBug } from '../toko/bug'
import type { Aksi, IdBarang, IdBug } from '../toko/toko'
import { POTONG_TOLAK, nilai, poin } from './nilai'
import { BATAS_JEJAK, type Permainan, type Temuan, baru, skor } from './permainan'

const KUNCI = 'bughunt:v1'

const bulat = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0
const bugDikenal = (id: unknown): id is IdBug => semuaBug.has(id as IdBug)

function aksiSah(a: Aksi): boolean {
  switch (a.j) {
    case 'cari':
    case 'kupon':
    case 'hp':
      return typeof a.teks === 'string'
    case 'urut':
      return a.cara === 'bawaan' || a.cara === 'termurah'
    case 'tambah':
    case 'plus':
    case 'minus':
    case 'hapus':
      return idBarang.includes(a.id as IdBarang)
    case 'bayar':
      return true
    default:
      return false
  }
}
const jejakSah = (j: Aksi[]) => Array.isArray(j) && j.length <= BATAS_JEJAK && j.every(aksiSah)

// Tiap temuan dinilai ulang, jadi simpanan yang diubah tangan tidak menghasilkan temuan palsu.
function temuanSah(temuan: Temuan[], petunjuk: IdBug[]): boolean {
  const sudah: IdBug[] = []
  return temuan.every(({ bug, laporan, poin: p }) => {
    if (!jejakSah(laporan.jejak) || !laporan.langkah.every(bulat)) return false
    if (laporan.barang !== undefined && !idBarang.includes(laporan.barang)) return false
    const putusan = nilai(laporan, sudah)
    if (putusan.hasil !== 'diterima' || putusan.bug !== bug) return false
    sudah.push(bug)
    return p === poin(bug, laporan, petunjuk.includes(bug))
  })
}

function sah(s: Permainan): boolean {
  return (
    ['pembuka', 'main', 'hasil'].includes(s.tahap) &&
    jejakSah(s.jejak) &&
    s.petunjuk.every(bugDikenal) &&
    temuanSah(s.temuan, s.petunjuk) &&
    bulat(s.ditolak) &&
    bulat(s.denda) &&
    s.denda <= s.ditolak * POTONG_TOLAK &&
    skor(s) >= 0 &&
    bulat(s.detik) &&
    typeof s.panduan === 'boolean'
  )
}

/** Permainan terakhir, atau permainan baru kalau simpanannya kosong, rusak, atau ditolak browser. */
export function baca(): Permainan {
  try {
    const isi = localStorage.getItem(KUNCI)
    if (!isi) return baru()
    const s = JSON.parse(isi) as Permainan
    // Simpanan versi pertama belum mencatat denda.
    s.denda ??= Math.min(s.ditolak * POTONG_TOLAK, skor({ ...s, denda: 0 }))
    return sah(s) ? { ...s, putusan: null } : baru()
  } catch {
    return baru() // JSON rusak, bentuknya lain, atau penyimpanan ditolak
  }
}

export function tulis(s: Permainan): void {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(s))
  } catch {
    // Permainan tetap berjalan selama halaman terbuka.
  }
}
