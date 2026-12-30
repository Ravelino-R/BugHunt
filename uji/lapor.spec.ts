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
  await expect(page.getByText('Skor 30')).toBeVisible() // ditolak saat skor 0, jadi tidak ada yang dikurangi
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
  test('ketukan pada bagian menyorot, ketukan pada cahaya menandai', async ({ page }) => {
    await mulai(page)
    await lakukan(page, tambah('payung'))
    await tombol(page, t.layar.nyalakan).tap()
    const nama = page.locator('[data-bidang="nama"]')
    await nama.tap()
    await expect(page.getByText(t.layar.ketukLagi)).toBeVisible()
    await expect(page.getByRole('dialog')).toBeHidden()
    await nama.tap()
    await expect(page.getByRole('dialog')).toBeVisible()
    await isiLaporan(page, 'salah-ketik')
    await tombol(page, t.layar.pilihSemua).click()
    await tombol(page, t.layar.kirim).click()
    await expect(page.getByText(/^Tertangkap: /)).toBeVisible()
    await expect(page.getByText(t.layar.ketukLagi)).toHaveCount(0)
  })
})

test('nama bagian yang disorot tidak terpotong di tepi layar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mulai(page)
  await tombol(page, t.layar.nyalakan).click()
  await page.locator('[data-bidang="potongan"]').evaluate((e) => e.scrollIntoView({ block: 'center' }))
  const r = (await page.locator('[data-bidang="potongan"]').boundingBox())!
  await page.mouse.move(r.x + r.width - 4, r.y + r.height / 2)
  const label = page.locator('.label')
  await expect(label).toHaveText(t.bidang.potongan)
  await expect.poll(async () => { const b = (await label.boundingBox())!; return b.x + b.width }).toBeLessThanOrEqual(390)
})

test('tanda di toko hanya tampil selama bug-nya terlihat', async ({ page }) => {
  await mulai(page)
  await tangkap(page, 'lencana')
  const lencana = page.locator('[data-bidang="lencana"]')
  await expect(lencana).toHaveClass(/kena/)
  await tombol(page, 'Hapus Kaos Polos dari keranjang').click()
  await expect(lencana).not.toHaveClass(/kena/)
})

test('kirim dua kali cepat pada laporan salah hanya mengurangi 5 poin', async ({ page }) => {
  await mulai(page)
  await lakukan(page, tambah('kaos'))
  await tandai(page, 'ongkir')
  await page.getByRole('radio').first().check()
  await page.getByRole('radio', { name: t.aturan.ongkir }).check()
  await tombol(page, t.layar.pilihSemua).click()
  await tombol(page, t.layar.kirim).dblclick()
  await expect(page.getByText(t.layar.tolakAturan)).toBeVisible()
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('bughunt:v1')!).ditolak)).toBe(1)
})

test('Esc di dialog tidak mematikan senter', async ({ page }) => {
  await mulai(page)
  await tombol(page, t.layar.nyalakan).click()
  await tombol(page, t.layar.aturan).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(tombol(page, t.layar.matikan)).toBeVisible()
})

test('menandai nama barang lain yang benar ditolak', async ({ page }) => {
  await mulai(page)
  await lakukan(page, tambah('payung'), tambah('kaos'))
  await tandai(page, 'nama') // barang terakhir, yaitu Kaos Polos
  await isiLaporan(page, 'salah-ketik')
  await tombol(page, t.layar.pilihSemua).click()
  await tombol(page, t.layar.kirim).click()
  await expect(page.getByText(t.layar.tolakAturan)).toBeVisible()
})

test('pesan penolakan menyebut pengurangan yang sebenarnya', async ({ page }) => {
  await mulai(page)
  const salah = async () => {
    await tandai(page, 'ongkir')
    await page.getByRole('radio').first().check()
    await page.getByRole('radio', { name: t.aturan.ongkir }).check()
    await tombol(page, t.layar.pilihSemua).click()
    await tombol(page, t.layar.kirim).click()
  }
  const kabar = page.getByRole('dialog').getByRole('status')
  await lakukan(page, tambah('kaos'))
  await salah()
  await expect(kabar).toHaveText('Bagian ini sesuai aturan, jadi bukan bug.') // skornya masih 0
  await tombol(page, t.layar.batal).click()
  await tangkap(page, 'lencana')
  await salah()
  await expect(kabar).toHaveText('Bagian ini sesuai aturan, jadi bukan bug. -5 poin.')
})
