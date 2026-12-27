import { expect, test } from '@playwright/test'
import { daftarBug } from '../src/toko/bug'
import { tambah } from '../src/toko/contoh'
import { isiLaporan, lakukan, mulai, t, tangkap, tombol, toples } from './bantu'

test('panduan mengikuti pemain sampai bug pertama tertangkap', async ({ page }) => {
  await mulai(page, false)
  await expect(page.getByText(t.layar.panduan1)).toBeVisible()
  await lakukan(page, tambah('payung'))
  await expect(page.getByText(t.layar.panduan2)).toBeVisible()
  await tombol(page, t.layar.nyalakan).click()
  await expect(page.getByText(t.layar.panduan3)).toBeVisible()
  await page.locator('[data-bidang="nama"]').click()
  await expect(page.getByRole('dialog').getByText(t.layar.panduan4)).toBeVisible()
  await isiLaporan(page, 'salah-ketik')
  await page.getByRole('checkbox').check()
  await tombol(page, t.layar.kirim).click()
  await toples(page, 1)
  await expect(tombol(page, t.layar.lewati)).toHaveCount(0)
})

test('panduan yang dilewati tidak muncul lagi', async ({ page }) => {
  await mulai(page)
  await page.reload()
  await expect(page.getByText(t.layar.belanja)).toBeVisible()
  await expect(tombol(page, t.layar.lewati)).toHaveCount(0)
})

test('petunjuk menyebut harganya sebelum dibuka', async ({ page }) => {
  await mulai(page)
  await tombol(page, t.layar.petunjuk).click()
  await expect(page.getByText(t.layar.infoPetunjuk)).toBeVisible()
  await expect(page.getByText(t.petunjuk['salah-ketik'])).toHaveCount(0)
  await tombol(page, t.layar.bukaPetunjuk).click()
  await expect(page.getByText(t.petunjuk['salah-ketik'])).toBeVisible()
  await tombol(page, t.layar.tutup).click()
  await tombol(page, t.layar.petunjuk).click()
  await expect(page.getByText(t.petunjuk['salah-ketik'])).toBeVisible()
})

test('selesai meminta konfirmasi sebelum membuka jawaban', async ({ page }) => {
  await mulai(page)
  await tangkap(page, 'lencana')
  await tombol(page, t.layar.selesai).click()
  await tombol(page, t.layar.batal).click()
  await toples(page, 1)
  await tombol(page, t.layar.selesai).click()
  await tombol(page, t.layar.yaSelesai).click()
  await expect(page.getByRole('heading', { name: '1 dari 10 bug tertangkap' })).toBeVisible()
  await expect(page.getByRole('listitem').filter({ hasText: t.layar.terlewat })).toHaveCount(9)
  await tombol(page, t.layar.mainLagi).click()
  await expect(tombol(page, t.layar.mulai)).toBeVisible()
})

test('sepuluh laporan benar bernilai 230', async ({ page }) => {
  test.setTimeout(90_000)
  await mulai(page)
  for (const [i, { id }] of daftarBug.entries()) {
    if (i) await tombol(page, t.layar.ulang).click()
    await tangkap(page, id)
  }
  await expect(page.getByRole('heading', { name: t.layar.semuaKetemu })).toBeVisible()
  await expect(page.getByText('230', { exact: true })).toBeVisible()
})

test('laporan tersalin sebagai Markdown', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await mulai(page)
  await tangkap(page, 'lencana')
  await tombol(page, t.layar.selesai).click()
  await tombol(page, t.layar.yaSelesai).click()
  await tombol(page, t.layar.salin).click()
  await expect(page.getByText(t.layar.tersalin)).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('## 1. Dua barang yang sama dihitung satu')
})

test('teks laporan tampil kalau papan klip ditolak', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('ditolak')) } })
  })
  await mulai(page)
  await tangkap(page, 'lencana')
  await tombol(page, t.layar.selesai).click()
  await tombol(page, t.layar.yaSelesai).click()
  await tombol(page, t.layar.salin).click()
  await expect(page.getByLabel(t.layar.gagalSalin)).toHaveValue(/## 1\. Dua barang/)
})

test('permainan baru dimulai dengan senter mati', async ({ page }) => {
  await mulai(page)
  await tombol(page, t.layar.nyalakan).click()
  await tombol(page, t.layar.selesai).click()
  await tombol(page, t.layar.yaSelesai).click()
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  await tombol(page, t.layar.mainLagi).click()
  await tombol(page, t.layar.mulai).click()
  await expect(tombol(page, t.layar.nyalakan)).toBeVisible()
})

test('panduan tidak menutupi kabar bug lain yang tertangkap', async ({ page }) => {
  await mulai(page, false)
  await tangkap(page, 'lencana')
  await expect(page.getByText(/^Tertangkap: /)).toBeVisible()
})
