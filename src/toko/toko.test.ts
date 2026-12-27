import { expect, test } from 'vitest'
import { type Aksi, type IdBarang, type IdBug, awal, jalankan, lakukan, lihat, pesan } from './toko'

const sehat = new Set<IdBug>()
const t = (...jejak: Aksi[]) => lihat(jalankan(jejak, sehat), sehat)
const p = (...jejak: Aksi[]) => pesan(jalankan(jejak, sehat))
const tambah = (id: IdBarang): Aksi => ({ j: 'tambah', id })
const plus = (id: IdBarang): Aksi => ({ j: 'plus', id })
const hapus = (id: IdBarang): Aksi => ({ j: 'hapus', id })
const cari = (teks: string): Aksi => ({ j: 'cari', teks })
const kupon = (teks = 'HEMAT10'): Aksi => ({ j: 'kupon', teks })
const hp = (teks = '081234567890'): Aksi => ({ j: 'hp', teks })
const bayar: Aksi = { j: 'bayar' }

test('pencarian mengabaikan huruf besar', () => {
  expect(t(cari('kaos')).katalog).toEqual(['kaos'])
  expect(t(cari('KAOS')).katalog).toEqual(['kaos'])
})

test('pencarian mengenal dua bahasa', () => {
  expect(t(cari('umbrella')).katalog).toEqual(['payung'])
  expect(t(cari('payung')).katalog).toEqual(['payung'])
})

test('pencarian aneh aman', () => {
  for (const aneh of ['x'.repeat(500), '<b>', '🐛']) expect(t(cari(aneh)).katalog).toEqual([])
})

test('isian dipotong ke 40 karakter', () => {
  expect(t(tambah('kaos'), hp('1'.repeat(500)), bayar).pesanan).toBeNull()
  expect(t(cari('kaos' + ' '.repeat(500))).katalog).toEqual(['kaos'])
})

test('termurah mengurutkan dari harga terendah', () => {
  expect(t({ j: 'urut', cara: 'termurah' }).katalog).toEqual([
    'kaki', 'buku', 'topi', 'botol', 'kaos', 'payung', 'lampu', 'tas',
  ])
})

test('lencana menghitung semua barang', () => {
  expect(t(tambah('kaos'), tambah('kaos')).lencana).toBe(2)
})

test('stok ditahan dari katalog dan dari keranjang', () => {
  for (const kedua of [tambah('lampu'), plus('lampu')]) {
    expect(t(tambah('lampu'), kedua).jumlah).toEqual([{ id: 'lampu', jumlah: 1 }])
    expect(p(tambah('lampu'), kedua)).toBe('stok-habis')
  }
})

test('minus berhenti di 1', () => {
  expect(t(tambah('kaos'), { j: 'minus', id: 'kaos' }).jumlah).toEqual([{ id: 'kaos', jumlah: 1 }])
})

test('ongkir gratis mulai tepat 200.000', () => {
  expect(t().ongkir).toBe(0)
  const kurang = t(tambah('kaos'), tambah('payung'), tambah('botol'), tambah('buku'))
  expect([kurang.subtotal, kurang.ongkir]).toEqual([180_000, 15_000])
  const pas = t(tambah('tas'), tambah('topi'), tambah('botol'))
  expect([pas.subtotal, pas.ongkir]).toEqual([200_000, 0])
})

test('kupon punya minimum belanja', () => {
  expect(p(tambah('kaos'), kupon())).toBe('kupon-minimum')
  expect(t(tambah('kaos'), kupon()).potongan).toBe(0)
  expect(t(tambah('kaos'), tambah('kaos'), kupon()).potongan).toBe(10_000)
  expect(p(tambah('tas'), kupon('GRATIS'))).toBe('kupon-salah')
})

test('potongan mengikuti isi keranjang', () => {
  const x = t(tambah('tas'), kupon(), tambah('kaos'))
  expect([x.potongan, x.total]).toEqual([17_000, 168_000])
})

test('potongan hilang di bawah minimum lalu kembali', () => {
  const turun = [tambah('tas'), tambah('kaos'), kupon(), hapus('tas')]
  expect(t(...turun).potongan).toBe(0)
  expect(t(...turun, tambah('tas')).potongan).toBe(17_000)
})

test('kupon hanya sekali, tanpa membedakan huruf', () => {
  expect(t(tambah('tas'), kupon(), kupon('hemat10')).potongan).toBe(12_000)
  expect(p(tambah('tas'), kupon(), kupon('hemat10'))).toBe('kupon-sudah')
})

test('nomor HP 10 sampai 13 angka', () => {
  for (const salah of ['1'.repeat(9), '1'.repeat(14), 'abcdefghijk']) {
    expect(p(tambah('kaos'), hp(salah), bayar)).toBe('hp-salah')
  }
  for (const benar of ['1'.repeat(10), '1'.repeat(13)]) {
    expect(t(tambah('kaos'), hp(benar), bayar).pesanan?.hp).toBe(benar)
  }
})

test('setelah bayar toko siap untuk pesanan berikutnya', () => {
  const x = t(tambah('tas'), kupon(), hp(), bayar)
  expect(x.pesanan?.total).toBe(123_000)
  expect([x.jumlah, x.stok.tas, x.potongan]).toEqual([[], 1, 0])
  const berikut = t(tambah('tas'), kupon(), hp(), bayar, tambah('tas'))
  expect([berikut.pesanan, berikut.potongan]).toEqual([null, 0])
})

test('tindakan mustahil diabaikan', () => {
  const x = t(plus('kaos'), { j: 'minus', id: 'kaos' }, hapus('kaos'), bayar)
  expect(x).toEqual(t())
  expect(p(bayar)).toBe('keranjang-kosong')
})

test('lakukan tidak mengubah keadaan lama', () => {
  const k = awal()
  lakukan(k, tambah('kaos'), sehat)
  expect(k).toEqual(awal())
})
