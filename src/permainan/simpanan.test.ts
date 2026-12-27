import { afterEach, expect, test, vi } from 'vitest'
import { contoh } from '../toko/contoh'
import { baru, ubah } from './permainan'
import { baca, tulis } from './simpanan'

function pasang(isi: string | null) {
  const data = new Map(isi === null ? [] : [['bughunt:v1', isi]])
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  })
  return data
}
afterEach(() => vi.unstubAllGlobals())

const sedang = [
  ...contoh.lencana.map((aksi) => ({ p: 'aksi', aksi }) as const),
  { p: 'petunjuk' } as const,
  { p: 'lapor', laporan: { bidang: 'lencana', aturan: 'lencana', kejadian: 'lencana', jejak: contoh.lencana, langkah: [0, 1] } } as const,
].reduce(ubah as never, ubah(baru(), { p: 'mulai' })) as ReturnType<typeof baru>

test('yang ditulis bisa dibaca lagi, tanpa putusan lama', () => {
  pasang(null)
  tulis(sedang)
  expect(sedang.temuan).toHaveLength(1)
  expect(baca()).toEqual({ ...sedang, putusan: null })
})

const rusak = (ganti: object) => JSON.stringify({ ...sedang, ...ganti })
test.each([
  '{', 'null', '[]', '{"tahap":1}',
  rusak({ petunjuk: ['bug-lain'] }),
  rusak({ jejak: [{ j: 'tambah', id: 'mobil' }] }),
  rusak({ jejak: [{ j: 'cari' }] }),
  rusak({ jejak: [null] }),
  rusak({ detik: 'lama' }),
  rusak({ ditolak: -5 }),
  rusak({ temuan: [{ bug: 'kupon-dobel', poin: 999 }] }),
  rusak({ temuan: [{ ...sedang.temuan[0], bug: 'kupon-dobel' }] }),
  rusak({ temuan: [sedang.temuan[0], sedang.temuan[0]] }),
])('simpanan rusak memulai dari awal: %s', (isi) => {
  pasang(isi)
  expect(baca()).toEqual(baru())
})

test('browser yang menolak penyimpanan tidak menghentikan permainan', () => {
  const tolak = () => { throw new Error('ditolak') }
  vi.stubGlobal('localStorage', { getItem: tolak, setItem: tolak })
  expect(baca()).toEqual(baru())
  expect(() => tulis(sedang)).not.toThrow()
})
