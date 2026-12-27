import { expect, test } from '@playwright/test'
import { bayar, hp, kupon, tambah } from '../src/toko/contoh'
import { lakukan, mulai, t, tombol, ulangToko } from './bantu'

test('belanja sampai pesanan dibuat', async ({ page }) => {
  await mulai(page)
  await lakukan(page, { j: 'cari', teks: 'Tas' })
  await expect(page.getByRole('listitem').filter({ hasText: 'Kaos Polos' })).toHaveCount(0)
  await lakukan(page, tambah('tas'), kupon(), hp(), bayar)
  await expect(page.getByText('Pesanan dibuat: Rp123.000, untuk nomor 081234567890.')).toBeVisible()
  await expect(page.getByLabel(t.layar.hp)).toHaveValue('')
})

test('nomor yang salah ditolak, dan menekan Bayar lagi tidak menggandakan catatan', async ({ page }) => {
  await mulai(page)
  await lakukan(page, tambah('kaos'), hp('123'), bayar, bayar)
  await expect(page.getByText(t.pesan['hp-salah'])).toBeVisible()
  const jejak = await page.evaluate(() => JSON.parse(localStorage.getItem('bughunt:v1')!).jejak)
  expect(jejak.map((a: { j: string }) => a.j)).toEqual(['tambah', 'hp', 'bayar', 'bayar'])
})

test('toko tetap sama setelah dimuat ulang dan setelah bahasa diganti', async ({ page }) => {
  await mulai(page)
  await lakukan(page, tambah('tas'), tambah('topi'))
  await page.reload()
  await expect(page.locator('[data-bidang="total"]')).toContainText('Rp170.000')
  await tombol(page, t.layar.gantiBahasa).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('[data-bidang="total"]')).toContainText('Rp170,000')
  await expect(page.locator('[data-bidang="nama"]').first()).toHaveText('Canvas Bag')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

test('tombol bahasa tetap berlaku saat alamatnya memakai ?lang', async ({ page }) => {
  await page.goto('./?lang=en')
  await page.getByRole('button', { name: 'Indonesia' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'id')
})

test('isian HTML tampil sebagai teks', async ({ page }) => {
  await mulai(page)
  const isian = '<img src=x onerror=alert(1)>'
  await lakukan(page, { j: 'cari', teks: isian })
  await expect(page.getByText(t.layar.tidakAda)).toBeVisible()
  await expect(page.locator('img')).toHaveCount(0)
})

test('mengulang toko mengosongkan keranjang dan isian', async ({ page }) => {
  await mulai(page)
  await lakukan(page, tambah('tas'), hp('555'), { j: 'cari', teks: 'Tas' })
  await ulangToko(page)
  await expect(page.getByText(t.layar.keranjangKosong)).toBeVisible()
  await expect(page.getByLabel(t.layar.hp)).toHaveValue('')
  await expect(page.getByLabel(t.layar.cariBarang)).toHaveValue('')
})

test('catatan penuh meminta toko diulang', async ({ page }) => {
  await mulai(page)
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('bughunt:v1')!)
    s.jejak = Array.from({ length: 200 }, () => ({ j: 'urut', cara: 'termurah' }))
    localStorage.setItem('bughunt:v1', JSON.stringify(s))
  })
  await page.reload()
  await expect(page.getByText(t.layar.penuh)).toBeVisible()
  await expect(tombol(page, t.layar.bayar)).toBeDisabled()
})

test('layar 360 px tidak bergulir mendatar, dan menu bisa dibuka', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await mulai(page)
  await lakukan(page, tambah('payung'), tambah('tas'))
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  await expect(tombol(page, t.layar.aturan)).toBeHidden()
  await tombol(page, t.layar.menu).click()
  await tombol(page, t.layar.aturan).click()
  await expect(page.getByRole('dialog').getByText(t.aturan.kosong)).toBeVisible()
})

test('nomor untuk pesanan berikutnya tidak terhapus sendiri', async ({ page }) => {
  await mulai(page)
  await lakukan(page, tambah('tas'), hp(), bayar)
  await expect(page.getByText(/Pesanan dibuat/)).toBeVisible()
  await page.getByLabel(t.layar.hp).fill('0899')
  await page.waitForTimeout(2200) // jam permainan berdetak tiap detik
  await lakukan(page, { j: 'urut', cara: 'termurah' })
  await expect(page.getByLabel(t.layar.hp)).toHaveValue('0899')
})

test('fokus tidak hilang setelah barang dihapus', async ({ page }) => {
  await mulai(page)
  await lakukan(page, tambah('tas'), { j: 'hapus', id: 'tas' })
  await expect(page.getByRole('heading', { name: t.layar.keranjang })).toBeFocused()
})

test('toko baru dikosongkan setelah pemain setuju', async ({ page }) => {
  await mulai(page)
  await lakukan(page, tambah('tas'))
  const nama = page.locator('[data-bidang="nama"]')
  await tombol(page, t.layar.ulang).click()
  await tombol(page, t.layar.batal).click()
  await expect(nama).toHaveCount(1)
  await tombol(page, t.layar.ulang).click()
  await tombol(page, t.layar.yaUlang).click()
  await expect(nama).toHaveCount(0)
  await expect(page.getByRole('dialog')).toBeHidden()
})
