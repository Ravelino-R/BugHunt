import { barang } from '../toko/barang'
import type { Aksi, IdBarang } from '../toko/toko'
import { en } from './en'
import { type Teks, id } from './id'

export type Bahasa = 'id' | 'en'
export type { Teks }
export const teks: Record<Bahasa, Teks> = { id, en }

const dikenal = (b: string | null): b is Bahasa => b === 'id' || b === 'en'

/** Urutan: alamat (?lang=en), pilihan terakhir, lalu bahasa browser. */
export function pilihBahasa(search: string, tersimpan: string | null, browser: string): Bahasa {
  const diminta = new URLSearchParams(search).get('lang')
  if (dikenal(diminta)) return diminta
  if (dikenal(tersimpan)) return tersimpan
  return /^id\b/i.test(browser) ? 'id' : 'en'
}

/** Mengisi `{kunci}` di dalam teks. */
export const isi = (pola: string, nilai: Record<string, string | number>): string =>
  pola.replace(/\{(\w+)\}/g, (semua, k: string) => String(nilai[k] ?? semua))

const KUNCI = 'caribug:bahasa'

export function bahasaAwal(): Bahasa {
  let tersimpan: string | null = null
  try {
    tersimpan = localStorage.getItem(KUNCI)
  } catch {
    // Penyimpanan ditolak: pakai bahasa browser.
  }
  return pilihBahasa(location.search, tersimpan, navigator.language)
}

export function simpanBahasa(b: Bahasa): void {
  try {
    localStorage.setItem(KUNCI, b)
  } catch {
    // Pilihannya tetap berlaku selama halaman terbuka.
  }
}

export const rupiah = (n: number, b: Bahasa): string =>
  `${n < 0 ? '-' : ''}Rp${Math.abs(n).toLocaleString(b === 'id' ? 'id-ID' : 'en-US')}`

const SALAH_KETIK: Record<Bahasa, string> = { id: 'Payung Lpiat', en: 'Fodling Umbrella' }

export const namaDiKeranjang = (id: IdBarang, salah: boolean, b: Bahasa): string =>
  salah ? SALAH_KETIK[b] : barang[id].nama[b]

export function tulisAksi(a: Aksi, b: Bahasa): string {
  const t = teks[b].aksi
  switch (a.j) {
    case 'cari':
      return a.teks ? isi(t.cari, { x: a.teks }) : t.cariKosong
    case 'kupon':
    case 'hp':
      return isi(t[a.j], { x: a.teks })
    case 'urut':
      return t[a.cara]
    case 'bayar':
      return t.bayar
    default:
      return isi(t[a.j], { x: barang[a.id].nama[b] })
  }
}
