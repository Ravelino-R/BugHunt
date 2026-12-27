import { expect, test } from '@playwright/test'
import { contoh, hp, tambah } from '../src/toko/contoh'
import { isiLaporan, lakukan, mulai, t, tandai, tangkap, tombol, toples } from './bantu'

test('laporan yang benar memasukkan bug ke toples', async ({ page }) => {
  await mulai(page)
  await tangkap(page, 'lencana')
  await toples(page, 1)
  await expect(page.getByText('Tertangkap: Dua barang yang sama dihitung satu. +10 poin.')).toBeVisible()
  await expect(tombol(page, t.layar.nyalakan)).toBeFocused()
  await page.reload()
  await toples(page, 1)
})

test('laporan ditolak menyebut alasannya dan isiannya tetap ada', async ({ page }) => {
  await mulai(page)
  await lakukan(page, ...contoh['kupon-dobel'])
  await tandai(page, 'potongan')
  await isiLaporan(page, 'kupon-dobel')
  const langkah = page.getByRole('dialog').getByRole('checkbox')
  await langkah.nth(0).check()
  await tombol(page, t.layar.kirim).click()
  await expect(page.getByText(t.layar.tolakLangkah)).toBeVisible()
  await expect(langkah.nth(0)).toBeChecked()
  await langkah.nth(1).check()
  await langkah.nth(2).check()
  await tombol(page, t.layar.kirim).click()
  await toples(page, 1)
  await expect(page.getByText('Skor 25')).toBeVisible()
})

test('penolakan lama tidak tampil di laporan berikutnya', async ({ page }) => {
  await mulai(page)
  await lakukan(page, tambah('kaos'))
  await tandai(page, 'ongkir')
  await page.getByRole('radio').first().check()
  await page.getByRole('radio', { name: t.aturan.ongkir }).check()
  await tombol(page, t.layar.pilihSemua).click()
  await tombol(page, t.layar.kirim).click()
  await expect(page.getByText(t.layar.tolakAturan)).toBeVisible()
  await tombol(page, t.layar.batal).click()
  await tandai(page, 'total')
  await expect(page.getByText(t.layar.tolakAturan)).toHaveCount(0)
})

test('toko tidak bereaksi saat senter menyala, dan Esc mematikannya', async ({ page }) => {
  await mulai(page)
  await lakukan(page, tambah('kaos'), hp())
  await tombol(page, t.layar.nyalakan).click()
  await page.getByText(t.layar.bayar, { exact: true }).click({ force: true })
  await page.keyboard.press('Escape')
  await expect(tombol(page, t.layar.nyalakan)).toBeFocused()
  await expect(page.getByText(/Pesanan dibuat/)).toHaveCount(0)
  await expect(page.locator('[data-bidang="lencana"]')).toContainText('1')
})

test('kirim dua kali cepat hanya menghasilkan satu temuan', async ({ page }) => {
  await mulai(page)
  await lakukan(page, ...contoh.lencana)
  await tandai(page, 'lencana')
  await isiLaporan(page, 'lencana')
  await tombol(page, t.layar.pilihSemua).click()
  await tombol(page, t.layar.kirim).evaluate((b: HTMLButtonElement) => { b.click(); b.click() })
  await toples(page, 1)
  await expect(page.getByText('Skor 10')).toBeVisible()
})

test('satu bug bisa ditangkap dengan papan ketik saja', async ({ page }) => {
  await mulai(page)
  const fokus = async (teks: string | RegExp) => {
    for (let i = 0; i < 90; i++) {
      await page.keyboard.press('Tab')
      const nama = await page.evaluate(() => {
        const e = document.activeElement as HTMLInputElement
        return e.getAttribute('aria-label') ?? e.labels?.[0]?.textContent ?? e.textContent ?? ''
      })
      if (typeof teks === 'string' ? nama === teks : teks.test(nama)) return
    }
    throw new Error(`tidak terjangkau: ${teks}`)
  }
  await fokus('Tambah Payung Lipat ke keranjang')
  await page.keyboard.press('Enter')
  await fokus(t.layar.nyalakan)
  await page.keyboard.press('Enter')
  await fokus(/^Nama barang di keranjang/)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  const pilih = async (kelompok: string, name: string) => {
    const radio = page.getByRole('group', { name: kelompok }).getByRole('radio')
    await fokus(await radio.first().evaluate((r: HTMLInputElement) => r.labels![0]!.textContent!))
    await page.keyboard.press('Space')
    const dipilih = page.getByRole('radio', { name, exact: true })
    for (let k = 0; k < 12 && !(await dipilih.isChecked()); k++) await page.keyboard.press('ArrowDown')
  }
  await pilih(t.layar.tanyaKejadian, t.kejadian['salah-ketik'])
  await fokus('Tambah Payung Lipat ke keranjang')
  await page.keyboard.press('Space')
  await pilih(t.layar.tanyaAturan, t.aturan.nama)
  await fokus(t.layar.kirim)
  await page.keyboard.press('Enter')
  await toples(page, 1)
})

test.describe('layar sentuh', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  test('ketukan pertama menyorot, ketukan kedua menandai', async ({ page }) => {
    await mulai(page)
    await lakukan(page, tambah('payung'))
    await tombol(page, t.layar.nyalakan).tap()
    const nama = page.locator('[data-bidang="nama"]')
    await nama.tap()
    await expect(page.getByText(t.layar.ketukLagi)).toBeVisible()
    await expect(page.getByRole('dialog')).toBeHidden()
    await nama.tap()
    await expect(page.getByRole('dialog')).toBeVisible()
  })
})
