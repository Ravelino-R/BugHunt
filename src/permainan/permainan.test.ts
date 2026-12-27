import { expect, test } from 'vitest'
import { cariBug, daftarBug } from '../toko/bug'
import { contoh, tambah } from '../toko/contoh'
import type { IdBug } from '../toko/toko'
import type { Laporan } from './nilai'
import { type Permainan, type Perintah, baru, skor, ubah } from './permainan'

const laporan = (bug: IdBug): Laporan => ({
  bidang: cariBug(bug).bidang[0]!, aturan: cariBug(bug).aturan, kejadian: bug,
  jejak: contoh[bug], langkah: contoh[bug].map((_, i) => i),
})
const lapor = (bug: IdBug): Perintah => ({ p: 'lapor', laporan: laporan(bug) })
const salah: Perintah = { p: 'lapor', laporan: { ...laporan('kupon-terbawa'), langkah: [] } }
const main = (...perintah: Perintah[]): Permainan => perintah.reduce(ubah, ubah(baru(), { p: 'mulai' }))

test('sepuluh laporan benar bernilai 230 dan membuka hasil', () => {
  const s = main(...daftarBug.map((b) => lapor(b.id)))
  expect([skor(s), s.tahap]).toEqual([230, 'hasil'])
})

test('laporan ditolak mengurangi 5, dan skor tidak minus', () => {
  expect(skor(main(salah))).toBe(0)
  expect(skor(main(lapor('kupon-dobel'), salah))).toBe(25)
  expect(main(salah).putusan).toEqual({ hasil: 'ditolak', alasan: 'langkah' })
})

test('penolakan saat skor 0 tidak menjadi utang', () => {
  const s = main(salah, salah, salah, lapor('lencana'))
  expect([skor(s), s.ditolak]).toEqual([10, 3])
  const t = [salah, salah, salah, lapor('salah-ketik')].reduce(ubah, s)
  expect(skor(t)).toBe(10)
})

test('menandai akibat bug lain tidak mengurangi skor', () => {
  const jejak = [...contoh['ongkir-batas'], { j: 'hp', teks: '081234567890' } as const, { j: 'bayar' } as const]
  const s = main({ p: 'lapor', laporan: { bidang: 'pesanan', aturan: 'ongkir', kejadian: 'kecoh-pesanan-total', jejak, langkah: [0] } })
  expect([s.putusan, s.ditolak]).toEqual([{ hasil: 'ditolak', alasan: 'akibat' }, 0])
})

test('laporan ulang tidak mengubah skor', () => {
  const s = main(lapor('lencana'), lapor('lencana'))
  expect([s.temuan.length, skor(s), s.putusan?.hasil]).toEqual([1, 10, 'sudah'])
})

test('petunjuk menunjuk bug pertama yang belum ditemukan', () => {
  expect(main({ p: 'petunjuk' }, { p: 'petunjuk' }).petunjuk).toEqual(['salah-ketik'])
  const s = main(lapor('salah-ketik'), { p: 'petunjuk' }, lapor('cari-huruf'), { p: 'petunjuk' })
  expect(s.petunjuk).toEqual(['cari-huruf', 'lencana'])
  expect(skor(s)).toBe(10 + 15)
})

test('jejak berhenti di 200 tindakan', () => {
  const s = main(...Array.from({ length: 201 }, (): Perintah => ({ p: 'aksi', aksi: tambah('kaos') })))
  expect(s.jejak).toHaveLength(200)
})

test('mengulang toko hanya mengosongkan jejak', () => {
  const s = main({ p: 'petunjuk' }, { p: 'aksi', aksi: tambah('kaos') }, lapor('lencana'), salah, { p: 'ulang-toko' })
  expect(s.jejak).toEqual([])
  expect([s.temuan.length, s.petunjuk.length, s.ditolak]).toEqual([1, 1, 1])
})

test('toko dan waktu hanya berjalan saat bermain', () => {
  const s = [{ p: 'aksi', aksi: tambah('kaos') }, { p: 'detik' }].reduce(
    (x, p) => ubah(x, p as Perintah), baru())
  expect(s).toEqual(baru())
  expect(main({ p: 'detik' }, { p: 'detik' }).detik).toBe(2)
})

test('panduan selesai setelah bug pertama atau saat dilewati', () => {
  expect(main().panduan).toBe(true)
  expect(main(lapor('lencana')).panduan).toBe(true)
  expect(main(lapor('salah-ketik')).panduan).toBe(false)
  expect(main({ p: 'lewati-panduan' }).panduan).toBe(false)
})

test('menandai lagi menghapus putusan lama', () => {
  expect(main(salah, { p: 'tandai' }).putusan).toBeNull()
})

test('selesai lalu main lagi', () => {
  expect(main({ p: 'selesai' }).tahap).toBe('hasil')
  expect(main(lapor('lencana'), { p: 'selesai' }, { p: 'main-lagi' })).toEqual(baru())
})
