// Seluruh perilaku toko. Keadaannya selalu dihitung dari daftar tindakan (jejak),
// jadi langkah yang dilaporkan pemain bisa dimainkan ulang dengan hasil yang sama.
import { type IdBarang, barang, idBarang } from './barang'

export type { IdBarang }

export type IdBug =
  | 'salah-ketik' | 'cari-huruf' | 'lencana' | 'urut-teks' | 'ongkir-batas'
  | 'nomor-hp' | 'potongan-basi' | 'kupon-dobel' | 'stok-minus' | 'kupon-terbawa'

export type Aksi =
  | { j: 'cari' | 'kupon' | 'hp'; teks: string }
  | { j: 'urut'; cara: 'bawaan' | 'termurah' }
  | { j: 'tambah' | 'plus' | 'minus' | 'hapus'; id: IdBarang }
  | { j: 'bayar' }

export type Pesan =
  | 'stok-habis' | 'kupon-salah' | 'kupon-minimum' | 'kupon-sudah' | 'kupon-dipakai'
  | 'hp-salah' | 'keranjang-kosong' | null

type Baris = { id: IdBarang; jumlah: number }
type Pesanan = { total: number; hp: string }

export type Tampak = {
  katalog: IdBarang[]
  nama: { id: IdBarang; salah: boolean }[]
  lencana: number
  jumlah: Baris[]
  stok: Record<IdBarang, number>
  subtotal: number
  potongan: number
  ongkir: number
  total: number
  pesanan: Pesanan | null
}
export type Bidang = keyof Tampak

export type Keadaan = {
  readonly cari: string
  readonly urut: 'bawaan' | 'termurah'
  readonly keranjang: readonly Baris[]
  readonly stok: Record<IdBarang, number>
  // `beku`: potongan yang dihitung sekali saat kupon dipakai. `terbawa`: berasal dari pesanan sebelumnya.
  readonly kupon: { kode: string; kali: number; beku: number; terbawa: boolean } | null
  readonly hp: string
  readonly pesanan: Pesanan | null
  readonly pesan: Pesan
}

type Bug = ReadonlySet<IdBug>

const KUPON = 'HEMAT10'
const MINIMUM_KUPON = 100_000
const ONGKIR = 15_000
const GRATIS_ONGKIR = 200_000
export const PANJANG_ISIAN = 40

export const awal = (): Keadaan => ({
  cari: '',
  urut: 'bawaan',
  keranjang: [],
  stok: Object.fromEntries(idBarang.map((id) => [id, barang[id].stok])) as Record<IdBarang, number>,
  kupon: null,
  hp: '',
  pesanan: null,
  pesan: null,
})

const hitungSubtotal = (k: Keadaan) => k.keranjang.reduce((n, b) => n + b.jumlah * barang[b.id].harga, 0)

const ubahJumlah = (k: Keadaan, id: IdBarang, selisih: number) =>
  k.keranjang.map((b) => (b.id === id ? { ...b, jumlah: b.jumlah + selisih } : b))

export function lakukan(lama: Keadaan, a: Aksi, bug: Bug): Keadaan {
  const k: Keadaan = { ...lama, pesan: null }
  switch (a.j) {
    case 'cari':
      return { ...k, cari: a.teks.slice(0, PANJANG_ISIAN).trim() }
    case 'urut':
      return { ...k, urut: a.cara }
    case 'hp':
      return { ...k, hp: a.teks.slice(0, PANJANG_ISIAN).trim() }
    case 'tambah': {
      const jumlah = k.keranjang.find((b) => b.id === a.id)?.jumlah ?? 0
      if (jumlah >= k.stok[a.id]) return { ...k, pesan: 'stok-habis' }
      const keranjang = jumlah ? ubahJumlah(k, a.id, 1) : [...k.keranjang, { id: a.id, jumlah: 1 }]
      return { ...k, keranjang, pesanan: null }
    }
    case 'plus': {
      const baris = k.keranjang.find((b) => b.id === a.id)
      if (!baris) return k
      if (!bug.has('stok-minus') && baris.jumlah >= k.stok[a.id]) return { ...k, pesan: 'stok-habis' }
      return { ...k, keranjang: ubahJumlah(k, a.id, 1) }
    }
    case 'minus': {
      const baris = k.keranjang.find((b) => b.id === a.id)
      return baris && baris.jumlah > 1 ? { ...k, keranjang: ubahJumlah(k, a.id, -1) } : k
    }
    case 'hapus':
      return { ...k, keranjang: k.keranjang.filter((b) => b.id !== a.id) }
    case 'kupon':
      return pakaiKupon(k, a.teks.slice(0, PANJANG_ISIAN).trim(), bug)
    case 'bayar':
      return bayar(k, bug)
  }
}

function pakaiKupon(k: Keadaan, kode: string, bug: Bug): Keadaan {
  if (kode.toUpperCase() !== KUPON) return { ...k, pesan: 'kupon-salah' }
  const dobel = bug.has('kupon-dobel') && k.kupon?.kali === 1 && k.kupon.kode !== kode
  if (k.kupon && !dobel) return { ...k, pesan: 'kupon-sudah' }
  const subtotal = hitungSubtotal(k)
  if (subtotal < MINIMUM_KUPON) return { ...k, pesan: 'kupon-minimum' }
  const kupon = { kode, kali: (k.kupon?.kali ?? 0) + 1, beku: (k.kupon?.beku ?? 0) + subtotal / 10, terbawa: k.kupon?.terbawa ?? false }
  return { ...k, kupon, pesan: 'kupon-dipakai' }
}

function bayar(k: Keadaan, bug: Bug): Keadaan {
  if (!k.keranjang.length) return { ...k, pesan: 'keranjang-kosong' }
  const polaHp = bug.has('nomor-hp') ? /^.{10,13}$/ : /^\d{10,13}$/
  if (!polaHp.test(k.hp)) return { ...k, pesan: 'hp-salah' }
  const stok = { ...k.stok }
  for (const b of k.keranjang) stok[b.id] -= b.jumlah
  const kupon = bug.has('kupon-terbawa') && k.kupon ? { ...k.kupon, terbawa: true } : null
  return { ...k, stok, keranjang: [], kupon, hp: '', pesanan: { total: lihat(k, bug).total, hp: k.hp } }
}

function hitungPotongan(k: Keadaan, subtotal: number, bug: Bug): number {
  if (!k.kupon) return 0
  if (bug.has('potongan-basi')) return Math.min(k.kupon.beku, subtotal)
  return subtotal >= MINIMUM_KUPON ? (subtotal / 10) * k.kupon.kali : 0
}

function susunKatalog(k: Keadaan, bug: Bug): IdBarang[] {
  const samakan = (teks: string) => (bug.has('cari-huruf') ? teks : teks.toLowerCase())
  const cocok = idBarang.filter((id) =>
    Object.values(barang[id].nama).some((nama) => samakan(nama).includes(samakan(k.cari))),
  )
  if (k.urut === 'bawaan') return cocok
  // Tanpa pembanding, sort() mengurutkan sebagai teks: "120000" sebelum "15000".
  const harga = cocok.map((id) => barang[id].harga)
  if (bug.has('urut-teks')) harga.sort()
  else harga.sort((x, y) => x - y)
  return harga.map((h) => cocok.find((id) => barang[id].harga === h)!)
}

export function lihat(k: Keadaan, bug: Bug): Tampak {
  const subtotal = hitungSubtotal(k)
  const potongan = hitungPotongan(k, subtotal, bug)
  const gratis = bug.has('ongkir-batas') ? subtotal > GRATIS_ONGKIR : subtotal >= GRATIS_ONGKIR
  const ongkir = !k.keranjang.length || gratis ? 0 : ONGKIR
  return {
    katalog: susunKatalog(k, bug),
    nama: k.keranjang.map(({ id }) => ({ id, salah: id === 'payung' && bug.has('salah-ketik') })),
    lencana: k.keranjang.reduce((n, b) => n + (bug.has('lencana') ? 1 : b.jumlah), 0),
    jumlah: [...k.keranjang],
    stok: k.stok,
    subtotal,
    potongan,
    ongkir,
    total: subtotal - potongan + ongkir,
    pesanan: k.pesanan,
  }
}

export const pesan = (k: Keadaan): Pesan => k.pesan

export const jalankan = (jejak: readonly Aksi[], bug: Bug): Keadaan =>
  jejak.reduce((k, a) => lakukan(k, a, bug), awal())
