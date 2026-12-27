import { expect, test } from 'vitest'
import { cariBug, daftarBug } from '../toko/bug'
import { bayar, contoh, hp, kupon, tambah } from '../toko/contoh'
import type { Aksi, Bidang, IdBug } from '../toko/toko'
import { type Laporan, nilai, pilihanKejadian, poin } from './nilai'

const lapor = (bug: IdBug, jejak: Aksi[], bidang: Bidang = cariBug(bug).bidang[0]!): Laporan => ({
  bidang, aturan: cariBug(bug).aturan, kejadian: bug, jejak, langkah: jejak.map((_, i) => i),
})
const semuaBidang: Bidang[] = [
  'katalog', 'nama', 'lencana', 'jumlah', 'stok', 'subtotal', 'potongan', 'ongkir', 'total', 'pesanan',
]

test.each(daftarBug)('laporan $id yang benar diterima', ({ id }) => {
  expect(nilai(lapor(id, contoh[id]), [])).toEqual({ hasil: 'diterima', bug: id })
})

test('bagian yang benar ditolak karena sesuai aturan', () => {
  expect(nilai(lapor('ongkir-batas', [tambah('kaos')]), [])).toEqual({ hasil: 'ditolak', alasan: 'sesuai-aturan' })
})

test('penjelasan yang tidak cocok ditolak', () => {
  expect(nilai(lapor('kupon-dobel', contoh['potongan-basi']), [])).toEqual({ hasil: 'ditolak', alasan: 'penjelasan' })
  const campur = { ...lapor('potongan-basi', contoh['potongan-basi']), aturan: 'total' as const }
  expect(nilai(campur, [])).toEqual({ hasil: 'ditolak', alasan: 'penjelasan' })
})

test('dua bug di total dibedakan oleh pilihan pemain', () => {
  const jejak = [tambah('tas'), kupon(), tambah('topi'), tambah('botol')]
  for (const bug of ['ongkir-batas', 'potongan-basi'] as const) {
    expect(nilai(lapor(bug, jejak, 'total'), [])).toEqual({ hasil: 'diterima', bug })
  }
})

test('langkah yang tidak memunculkan bug ditolak', () => {
  const l = lapor('kupon-dobel', contoh['kupon-dobel'])
  for (const langkah of [[0, 1], [], [99, -1]]) {
    expect(nilai({ ...l, langkah }, [])).toEqual({ hasil: 'ditolak', alasan: 'langkah' })
  }
})

test('langkah dimainkan menurut urutan jejak', () => {
  expect(nilai({ ...lapor('kupon-dobel', contoh['kupon-dobel']), langkah: [2, 0, 1] }, []).hasil).toBe('diterima')
})

test('bug yang sudah dilaporkan dikenali', () => {
  expect(nilai(lapor('lencana', contoh.lencana), ['lencana'])).toEqual({ hasil: 'sudah', bug: 'lencana' })
})

const sela = (n: number): Aksi[] => Array.from({ length: n }, () => ({ j: 'cari', teks: 'x' }))

test('poin mengikuti keparahan, langkah berlebih, dan petunjuk', () => {
  const nilaiPoin = (bug: IdBug, lebih: number, petunjuk = false) =>
    poin(bug, lapor(bug, [...sela(lebih), ...contoh[bug]]), petunjuk)
  // Pencarian yang diulang tidak memengaruhi kupon atau lencana.
  expect(nilaiPoin('kupon-dobel', 0)).toBe(30)
  expect(nilaiPoin('kupon-dobel', 3)).toBe(24)
  expect(nilaiPoin('kupon-dobel', 20)).toBe(15)
  expect(nilaiPoin('lencana', 20, true)).toBe(0)
  expect(nilaiPoin('nomor-hp', 0, true)).toBe(15)
})

test('langkah yang semuanya diperlukan tidak mengurangi poin', () => {
  const lima = Array.from({ length: 5 }, () => tambah('kaos'))
  expect(poin('stok-minus', lapor('stok-minus', [...lima, { j: 'plus', id: 'kaos' }]), false)).toBe(30)
  expect(poin('stok-minus', lapor('stok-minus', [...contoh['stok-minus'], hp(), bayar], 'stok'), false)).toBe(30)
})

test('bagian yang salah karena bug lain tidak disebut sesuai aturan', () => {
  const jejak = [...contoh['ongkir-batas'], hp(), bayar]
  const l: Laporan = { bidang: 'pesanan', aturan: 'ongkir', kejadian: 'kecoh-pesanan-total', jejak, langkah: [0, 1, 2, 3, 4] }
  expect(nilai(l, [])).toEqual({ hasil: 'ditolak', alasan: 'akibat' })
})

test('kupon terbawa dikenali walaupun potongannya kebetulan benar', () => {
  const jejak = [tambah('tas'), kupon(), hp(), bayar, tambah('tas'), kupon()]
  expect(nilai(lapor('kupon-terbawa', jejak), [])).toEqual({ hasil: 'diterima', bug: 'kupon-terbawa' })
  const biasa = [tambah('tas'), kupon()]
  expect(nilai(lapor('kupon-terbawa', biasa), []).hasil).toBe('ditolak')
})

test('pengecoh potongan tidak pernah benar di toko rusak', () => {
  expect(pilihanKejadian('potongan')).not.toContain('kecoh-potongan-minimum')
})

test('pilihan kejadian cukup banyak, lengkap, dan jawabannya tidak berpola letak', () => {
  const letak = new Set<string>()
  for (const b of semuaBidang) {
    const pilihan = pilihanKejadian(b)
    expect(pilihan.length).toBeGreaterThanOrEqual(4)
    expect(new Set(pilihan).size).toBe(pilihan.length)
    expect(pilihanKejadian(b)).toEqual(pilihan)
    const milik = daftarBug.filter((x) => x.bidang.includes(b)).map((x) => x.id)
    for (const id of milik) expect(pilihan).toContain(id)
    if (milik.length === 1) letak.add(String(pilihan.indexOf(milik[0]!)))
  }
  expect(letak.size).toBeGreaterThan(1)
})

test('yang ditandai harus barang yang salah, bukan barang lain di bagian yang sama', () => {
  const jejak = [tambah('payung'), tambah('kaos')]
  const l = lapor('salah-ketik', jejak)
  expect(nilai({ ...l, barang: 'kaos' }, [])).toEqual({ hasil: 'ditolak', alasan: 'sesuai-aturan' })
  expect(nilai({ ...l, barang: 'payung' }, []).hasil).toBe('diterima')

  const lebih = lapor('stok-minus', [tambah('topi'), ...contoh['stok-minus']])
  const isi = contoh['stok-minus'].find((a) => a.j === 'plus') as { id: 'kaos' }
  expect(nilai({ ...lebih, barang: 'topi' }, [])).toEqual({ hasil: 'ditolak', alasan: 'sesuai-aturan' })
  expect(nilai({ ...lebih, barang: isi.id }, []).hasil).toBe('diterima')
})

test('ringkasan pesanan yang nomornya benar bukan bug nomor HP', () => {
  const huruf = [tambah('kaos'), { j: 'hp', teks: 'abcdefghij' } as const, bayar]
  expect(nilai(lapor('nomor-hp', huruf), []).hasil).toBe('diterima')
  const l = lapor('nomor-hp', [...huruf, tambah('topi'), hp(), bayar])
  expect(nilai(l, [])).toEqual({ hasil: 'ditolak', alasan: 'sesuai-aturan' })
})

test('jumlah yang sudah kembali sesuai stok bukan bug stok', () => {
  const lima = Array.from({ length: 5 }, () => tambah('kaos'))
  const plus = { j: 'plus', id: 'kaos' } as const
  const minus = { j: 'minus', id: 'kaos' } as const
  for (const b of ['jumlah', 'subtotal', 'total'] as const) {
    expect(nilai(lapor('stok-minus', [...lima, plus], b), []).hasil).toBe('diterima')
    expect(nilai(lapor('stok-minus', [...lima, plus, minus], b), []).hasil).toBe('ditolak')
  }
})
