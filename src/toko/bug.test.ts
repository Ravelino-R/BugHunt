import { describe, expect, test } from 'vitest'
import { idBarang } from './barang'
import { daftarBug, langkahTersingkat, semuaBug, tampak } from './bug'
import { bayar, contoh, hp, kupon, tambah } from './contoh'
import { type Aksi, type IdBug, type Tampak, awal, jalankan, lakukan, lihat } from './toko'

const sehat = new Set<IdBug>()

// Yang diharapkan aturan toko untuk tiap jejak contoh.
const seharusnya: Record<IdBug, Partial<Tampak>> = {
  'salah-ketik': { nama: [{ id: 'payung', salah: false }] },
  'cari-huruf': { katalog: ['kaos'] },
  lencana: { lencana: 2 },
  'urut-teks': { katalog: ['kaki', 'buku', 'topi', 'botol', 'kaos', 'payung', 'lampu', 'tas'] },
  'ongkir-batas': { ongkir: 0, total: 200_000 },
  'nomor-hp': { pesanan: null },
  'potongan-basi': { potongan: 17_000 },
  'kupon-dobel': { potongan: 12_000 },
  'stok-minus': { jumlah: [{ id: 'lampu', jumlah: 1 }] },
  'kupon-terbawa': { potongan: 0 },
}

describe.each(daftarBug)('$id', ({ id, bidang }) => {
  test('toko sehat memenuhi aturan', () => {
    expect(lihat(jalankan(contoh[id], sehat), sehat)).toMatchObject(seharusnya[id])
  })
  test('toko rusak melanggar aturan', () => {
    expect(lihat(jalankan(contoh[id], semuaBug), semuaBug)).not.toMatchObject(seharusnya[id])
    expect(tampak(id, contoh[id], bidang[0]!)).toBe(true)
  })
  test('tidak tampak di toko yang baru dibuka', () => {
    for (const b of bidang) expect(tampak(id, [], b)).toBe(false)
  })
})

test('kupon dengan huruf yang sama tetap ditolak', () => {
  expect(tampak('kupon-dobel', [tambah('tas'), kupon(), kupon()], 'potongan')).toBe(false)
})

test('ongkir di bawah batas memang dikenakan', () => {
  expect(tampak('ongkir-batas', [tambah('tas'), tambah('payung')], 'ongkir')).toBe(false)
})

test('bagian di luar bug itu tidak dihitung', () => {
  expect(tampak('lencana', contoh.lencana, 'total')).toBe(false)
})

test('stok menjadi minus setelah pesanan dibuat', () => {
  const jejak = [...contoh['stok-minus'], hp(), bayar]
  expect(lihat(jalankan(jejak, semuaBug), semuaBug).stok.lampu).toBe(-1)
  expect(tampak('stok-minus', jejak, 'stok')).toBe(true)
  expect(jejak).toHaveLength(langkahTersingkat('stok-minus', 'stok'))
})

test('langkah tersingkat tiap bug sudah benar', { timeout: 120_000 }, () => {
  const tindakan: Aksi[] = [
    ...idBarang.flatMap((id) => (['tambah', 'plus', 'minus', 'hapus'] as const).map((j): Aksi => ({ j, id }))),
    kupon(), kupon('hemat10'), hp(), hp('abcdefghijk'), bayar,
    { j: 'cari', teks: 'kaos' }, { j: 'urut', cara: 'termurah' },
  ]
  const tanpa = daftarBug.map(({ id }) => new Set([...semuaBug].filter((b) => b !== id)))
  const semuaToko = [semuaBug, ...tanpa]
  const pertama = new Map<IdBug, number>()
  const pernah = new Set<string>()
  let baris = [semuaToko.map(() => awal())]
  for (let dalam = 1; dalam <= 5; dalam++) {
    const berikut: typeof baris = []
    for (const toko of baris) {
      for (const a of tindakan) {
        const baru = toko.map((k, i) => lakukan(k, a, semuaToko[i]!))
        const kunci = JSON.stringify(baru)
        if (pernah.has(kunci)) continue
        pernah.add(kunci)
        berikut.push(baru)
        const rusak = lihat(baru[0]!, semuaBug)
        daftarBug.forEach(({ id, bidang }, i) => {
          if (pertama.has(id)) return
          const lain = lihat(baru[i + 1]!, tanpa[i]!)
          if (bidang.some((b) => JSON.stringify(rusak[b]) !== JSON.stringify(lain[b]))) pertama.set(id, dalam)
        })
      }
    }
    baris = berikut
  }
  expect(daftarBug.map(({ id }) => pertama.get(id))).toEqual([1, 1, 2, 1, 3, 3, 3, 3, 2, 5])
  expect(daftarBug.map(({ langkah }) => langkah)).toEqual([1, 1, 2, 1, 3, 3, 3, 3, 2, 5])
})
