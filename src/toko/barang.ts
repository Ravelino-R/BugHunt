export type IdBarang = 'kaos' | 'topi' | 'tas' | 'botol' | 'payung' | 'kaki' | 'lampu' | 'buku'

export const barang: Record<IdBarang, { nama: { id: string; en: string }; harga: number; stok: number }> = {
  kaos: { nama: { id: 'Kaos Polos', en: 'Plain Shirt' }, harga: 50_000, stok: 5 },
  topi: { nama: { id: 'Topi Rimba', en: 'Jungle Hat' }, harga: 35_000, stok: 3 },
  tas: { nama: { id: 'Tas Kanvas', en: 'Canvas Bag' }, harga: 120_000, stok: 2 },
  botol: { nama: { id: 'Botol Minum', en: 'Water Bottle' }, harga: 45_000, stok: 4 },
  payung: { nama: { id: 'Payung Lipat', en: 'Folding Umbrella' }, harga: 60_000, stok: 6 },
  kaki: { nama: { id: 'Kaus Kaki', en: 'Wool Socks' }, harga: 15_000, stok: 10 },
  lampu: { nama: { id: 'Lampu Meja', en: 'Desk Lamp' }, harga: 90_000, stok: 1 },
  buku: { nama: { id: 'Buku Catatan', en: 'Pocket Notebook' }, harga: 25_000, stok: 8 },
}

export const idBarang = Object.keys(barang) as IdBarang[]
