// Jejak contoh untuk tiap bug. Dipakai oleh tes saja.
import type { Aksi, IdBarang, IdBug } from './toko'

export const tambah = (id: IdBarang): Aksi => ({ j: 'tambah', id })
export const kupon = (teks = 'HEMAT10'): Aksi => ({ j: 'kupon', teks })
export const hp = (teks = '081234567890'): Aksi => ({ j: 'hp', teks })
export const bayar: Aksi = { j: 'bayar' }

export const contoh: Record<IdBug, Aksi[]> = {
  'salah-ketik': [tambah('payung')],
  'cari-huruf': [{ j: 'cari', teks: 'kaos' }],
  lencana: [tambah('kaos'), tambah('kaos')],
  'urut-teks': [{ j: 'urut', cara: 'termurah' }],
  'ongkir-batas': [tambah('tas'), tambah('topi'), tambah('botol')],
  'nomor-hp': [tambah('kaos'), hp('abcdefghijk'), bayar],
  'potongan-basi': [tambah('tas'), kupon(), tambah('kaos')],
  'kupon-dobel': [tambah('tas'), kupon(), kupon('hemat10')],
  'stok-minus': [tambah('lampu'), { j: 'plus', id: 'lampu' }],
  'kupon-terbawa': [tambah('tas'), kupon(), hp(), bayar, tambah('kaos')],
}
