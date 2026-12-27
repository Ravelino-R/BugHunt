import { expect, test } from 'vitest'
import { daftarBug } from '../toko/bug'
import { laporanMarkdown } from '../permainan/laporan'
import { contoh } from '../toko/contoh'
import { namaDiKeranjang, pilihBahasa, rupiah, teks, tulisAksi } from './bahasa'

const daun = (o: object, awal = ''): [string, string][] =>
  Object.entries(o).flatMap(([k, v]) =>
    typeof v === 'object' ? daun(v, `${awal}${k}.`) : [[awal + k, String(v)] as [string, string]])

test('kedua bahasa punya kunci yang sama dan tidak ada yang kosong', () => {
  const [id, en] = [daun(teks.id), daun(teks.en)]
  expect(en.map(([k]) => k).sort()).toEqual(id.map(([k]) => k).sort())
  for (const [k, v] of [...id, ...en]) expect(v.trim(), k).not.toBe('')
})

test('nama yang salah ketik hanya muncul saat salah', () => {
  expect(namaDiKeranjang('payung', true, 'id')).toBe('Payung Lpiat')
  expect(namaDiKeranjang('payung', true, 'en')).toBe('Fodling Umbrella')
  expect(namaDiKeranjang('payung', false, 'id')).toBe('Payung Lipat')
})

test('bahasa: alamat, lalu simpanan, lalu browser', () => {
  expect(pilihBahasa('?lang=en', 'id', 'id-ID')).toBe('en')
  expect(pilihBahasa('?lang=fr', 'en', 'id-ID')).toBe('en')
  expect(pilihBahasa('', 'xx', 'id-ID')).toBe('id')
  expect(pilihBahasa('', null, 'fr-FR')).toBe('en')
})

test('rupiah', () => {
  expect(rupiah(50_000, 'id')).toBe('Rp50.000')
  expect(rupiah(50_000, 'en')).toBe('Rp50,000')
  expect(rupiah(0, 'id')).toBe('Rp0')
})

test('tindakan ditulis lengkap dengan isinya', () => {
  expect(tulisAksi({ j: 'tambah', id: 'tas' }, 'id')).toBe('Tambah Tas Kanvas ke keranjang')
  expect(tulisAksi({ j: 'kupon', teks: 'hemat10' }, 'en')).toBe('Apply coupon "hemat10"')
  expect(tulisAksi({ j: 'cari', teks: '' }, 'id')).toBe('Kosongkan pencarian')
})

test('laporan memuat judul, keparahan, langkah terpilih, seharusnya, dan yang terjadi', () => {
  const jejak = [{ j: 'cari', teks: 'topi' } as const, ...contoh.lencana]
  const md = laporanMarkdown([{ bug: 'lencana', poin: 10, laporan: {
    bidang: 'lencana', aturan: 'lencana', kejadian: 'lencana', jejak, langkah: [1, 2] } }], 'id')
  const urutan = [
    teks.id.kejadian.lencana, 'Keparahan: Ringan', '1. Tambah Kaos Polos ke keranjang',
    '2. Tambah Kaos Polos ke keranjang', teks.id.aturan.lencana, teks.id.kejadian.lencana]
  let letak = -1
  for (const x of urutan) {
    const di = md.indexOf(x, letak + 1)
    expect(di, x).toBeGreaterThan(letak)
    letak = di
  }
  expect(md).not.toContain('topi')
})

test('isian pemain tidak mengubah susunan laporan', () => {
  const md = laporanMarkdown([{ bug: 'cari-huruf', poin: 20, laporan: {
    bidang: 'katalog', aturan: 'cari', kejadian: 'cari-huruf', langkah: [0],
    jejak: [{ j: 'cari', teks: 'a\n# [x](y) `b` <i>' }] } }], 'id')
  expect(md).toContain('1. Cari "a \\# \\[x\\]\\(y\\) \\`b\\` \\<i\\>"')
  expect(md.split('\n').filter((b) => b.startsWith('# '))).toHaveLength(1)
})

test('petunjuk dan penjelasan ada untuk tiap bug', () => {
  for (const { id } of daftarBug) expect(teks.id.petunjuk[id]).not.toBe(teks.id.penjelasan[id])
})
