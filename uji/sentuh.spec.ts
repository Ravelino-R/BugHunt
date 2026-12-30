import { type Page, expect, test } from '@playwright/test'
import { lakukan, mulai, t, tombol } from './bantu'

// Sentuhan sungguhan lewat Chromium: browser sendiri yang memutuskan menggulir atau tidak.
async function jari(page: Page) {
  const cdp = await page.context().newCDPSession(page)
  const kirim = (type: 'touchStart' | 'touchMove' | 'touchEnd', ...titik: { x: number; y: number }[]) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: titik.map((p, id) => ({ ...p, id })) })
  let di = { x: 0, y: 0 }
  return {
    async tekan(x: number, y: number) { await kirim('touchStart', (di = { x, y })) },
    async geser(x: number, y: number) {
      const dari = di
      for (let i = 1; i <= 12; i++) {
        await kirim('touchMove', (di = { x: dari.x + ((x - dari.x) * i) / 12, y: dari.y + ((y - dari.y) * i) / 12 }))
        await page.waitForTimeout(16)
      }
    },
    angkat: () => kirim('touchEnd'),
  }
}
const cahaya = (page: Page) =>
  page.locator('.tirai').evaluate((e: HTMLElement) => ({ x: parseFloat(e.style.getPropertyValue('--x')), y: parseFloat(e.style.getPropertyValue('--y')) }))
const gulir = (page: Page) => page.evaluate(() => scrollY)
const kotak = async (page: Page, bidang: string) => {
  const r = (await page.locator(`[data-bidang="${bidang}"]`).first().boundingBox())!
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
}
async function siap(page: Page) {
  await mulai(page)
  await lakukan(page, { j: 'tambah', id: 'payung' })
  await tombol(page, t.layar.nyalakan).tap()
}

for (const [nama, viewport] of Object.entries({ hp: { width: 390, height: 844 }, tablet: { width: 1024, height: 768 } })) {
  test.describe(nama, () => {
    test.use({ hasTouch: true, isMobile: true, viewport })

    test('senter mengikuti jari dan ketukan pada cahaya menandai', async ({ page }) => {
      await siap(page)
      await page.locator('[data-bidang="ongkir"]').evaluate((e) => e.scrollIntoView({ block: 'center' }))
      const awal = await gulir(page)
      const sasaran = await kotak(page, 'ongkir')
      const j = await jari(page)
      await j.tekan(sasaran.x - 60, sasaran.y - 90)
      await j.geser(sasaran.x - 20, sasaran.y - 20)
      const satu = await cahaya(page)
      expect(satu.y).toBeLessThan(sasaran.y - 60) // di atas ujung jari, supaya tidak tertutup
      // Geser sampai cahayanya, bukan jarinya, tepat di sasaran.
      await j.geser(sasaran.x, sasaran.y + (sasaran.y - 20 - satu.y))
      await expect(page.locator('.sorot')).toHaveAttribute('data-bidang', 'ongkir')
      expect(await gulir(page)).toBe(awal)
      await j.angkat()
      await expect(page.getByRole('dialog')).toBeHidden()
      await expect(page.getByText(t.layar.ketukLagi)).toBeVisible()
      const c = await cahaya(page)
      await page.touchscreen.tap(c.x + 6, c.y + 8)
      await expect(page.getByRole('dialog')).toContainText(t.bidang.ongkir)
    })

    test('menggeser ke tepi menggulir toko, dan berhenti saat jari diangkat', async ({ page }) => {
      await siap(page)
      await page.evaluate(() => scrollTo(0, 0))
      const j = await jari(page)
      await j.tekan(200, 300)
      await j.geser(200, viewport.height - 20)
      await expect.poll(() => gulir(page)).toBeGreaterThan(150)
      await j.geser(200, 60)
      await expect.poll(() => gulir(page)).toBe(0)
      await j.geser(200, viewport.height - 20)
      await expect.poll(() => gulir(page)).toBeGreaterThan(50)
      await j.angkat()
      const berhenti = await gulir(page)
      await page.waitForTimeout(300)
      expect(await gulir(page)).toBe(berhenti)
    })

    test('ketukan di tempat kosong memindahkan cahaya', async ({ page }) => {
      await siap(page)
      await page.evaluate(() => scrollTo(0, 0))
      const judul = (await page.locator('.toko h1').boundingBox())!
      await page.touchscreen.tap(judul.x + 30, judul.y + 12)
      await expect.poll(async () => Math.round((await cahaya(page)).x)).toBe(Math.round(judul.x + 30))
      await expect(page.getByRole('dialog')).toBeHidden()
    })
  })
}

test.describe('senter mati', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  test('jari tetap menggulir halaman seperti biasa', async ({ page }) => {
    await mulai(page)
    const j = await jari(page)
    await j.tekan(200, 500)
    await j.geser(200, 200)
    await j.angkat()
    await expect.poll(() => gulir(page)).toBeGreaterThan(100)
  })
})

test.describe('kendali di HP', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })

  test('tombol bahasa tetap bekerja saat senter menyala', async ({ page }) => {
    await siap(page)
    await page.locator('.toko .bahasa').tap()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })

  test('menggulir dengan dua jari melepas sorotan yang sudah lewat', async ({ page }) => {
    await siap(page)
    const ongkir = page.locator('[data-bidang="ongkir"]')
    await ongkir.evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await ongkir.tap()
    await expect(ongkir).toHaveClass(/sorot/)
    const cdp = await page.context().newCDPSession(page)
    const dua = (type: 'touchStart' | 'touchMove' | 'touchEnd', y?: number) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: 120, y, id: 0 }, { x: 260, y, id: 1 }] : [] })
    const awal = await gulir(page)
    await dua('touchStart', 250)
    for (let i = 1; i <= 12; i++) await dua('touchMove', 250 + 30 * i)
    await dua('touchEnd')
    await expect.poll(() => gulir(page)).toBeLessThan(awal - 200)
    await expect(ongkir).not.toHaveClass(/sorot/)
  })

  test('klik dari alat bantu tetap menandai sesudah layar disentuh', async ({ page }) => {
    await siap(page)
    await page.locator('[data-bidang="stok"]').first().tap()
    await page.locator('[data-bidang="nama"]').evaluate((e: HTMLElement) => e.click())
    await expect(page.getByRole('dialog')).toContainText(t.bidang.nama)
  })

  test('membuka menu tidak memindahkan tombol senter atau memotong bilah', async ({ page }) => {
    await page.setViewportSize({ width: 740, height: 360 })
    await mulai(page)
    await tombol(page, t.layar.menu).tap()
    const senter = (await tombol(page, t.layar.nyalakan).boundingBox())!
    const menu = (await tombol(page, t.layar.menu).boundingBox())!
    expect(Math.abs(senter.y - menu.y)).toBeLessThan(2)
    expect((await page.locator('.buku').boundingBox())!.y).toBeGreaterThanOrEqual(0)
  })
})

test('toko berhenti sebelum catatan penuh memutus pembayaran', async ({ page }) => {
  await mulai(page)
  await lakukan(page, { j: 'tambah', id: 'kaos' })
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage['bughunt:v1']).jejak.length)).toBe(1)
  const isi = (n: number) => page.evaluate((n) => {
    const s = JSON.parse(localStorage['bughunt:v1'])
    s.jejak = [s.jejak[0], ...Array.from({ length: n - 1 }, () => ({ j: 'urut', cara: 'bawaan' }))]
    return JSON.stringify(s)
  }, n)
  const buka = async (simpanan: string) => {
    const p = await page.context().newPage()
    await p.addInitScript((x) => { localStorage['bughunt:v1'] = x }, simpanan)
    await p.goto('./')
    return p
  }
  const [cukup, penuh] = [await isi(198), await isi(199)]
  const a = await buka(cukup)
  await lakukan(a, { j: 'hp', teks: '081234567890' }, { j: 'bayar' })
  await expect(a.locator('.pesanan')).toBeVisible()
  const b = await buka(penuh)
  await expect(tombol(b, t.layar.bayar)).toBeDisabled()
  await expect(b.getByText(t.layar.penuh)).toBeVisible()
})
