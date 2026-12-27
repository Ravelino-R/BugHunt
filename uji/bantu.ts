import { type Page, expect } from '@playwright/test'
import { cariBug } from '../src/toko/bug'
import { contoh } from '../src/toko/contoh'
import type { Aksi, Bidang, IdBug } from '../src/toko/toko'
import { teks, tulisAksi } from '../src/teks/bahasa'

export const t = teks.id
export const tombol = (p: Page, name: string) => p.getByRole('button', { name, exact: true })

export async function mulai(p: Page, lewati = true) {
  p.on('pageerror', (e) => { throw e })
  await p.goto('./')
  await tombol(p, t.layar.mulai).click()
  if (lewati) await tombol(p, t.layar.lewati).click()
}

export async function lakukan(p: Page, ...aksi: Aksi[]) {
  for (const a of aksi) {
    if (a.j === 'cari') {
      await p.getByLabel(t.layar.cariBarang).fill(a.teks)
      await tombol(p, t.layar.cari).click()
    } else if (a.j === 'kupon') {
      await p.getByLabel(t.layar.kupon).fill(a.teks)
      await tombol(p, t.layar.pakai).click()
    } else if (a.j === 'hp') await p.getByLabel(t.layar.hp).fill(a.teks)
    else if (a.j === 'urut') await tombol(p, a.cara === 'termurah' ? t.layar.termurah : t.layar.urutanAwal).click()
    else if (a.j === 'bayar') await tombol(p, t.layar.bayar).click()
    else await tombol(p, tulisAksi(a, 'id')).click()
  }
}

export async function ulangToko(p: Page) {
  await tombol(p, t.layar.ulang).click()
  await tombol(p, t.layar.yaUlang).click()
}

export async function tandai(p: Page, bidang: Bidang) {
  await tombol(p, t.layar.nyalakan).click()
  await p.locator(`[data-bidang="${bidang}"]`).last().click()
  await expect(p.getByRole('dialog')).toBeVisible()
}

export async function isiLaporan(p: Page, bug: IdBug) {
  const d = p.getByRole('dialog')
  await d.getByRole('radio', { name: t.kejadian[bug], exact: true }).check()
  await d.getByRole('radio', { name: t.aturan[cariBug(bug).aturan], exact: true }).check()
}

export async function tangkap(p: Page, bug: IdBug) {
  await lakukan(p, ...contoh[bug])
  await tandai(p, cariBug(bug).bidang[0]!)
  await isiLaporan(p, bug)
  await tombol(p, t.layar.pilihSemua).click()
  await tombol(p, t.layar.kirim).click()
  await expect(p.getByRole('dialog')).toBeHidden()
}

export const toples = (p: Page, n: number) =>
  expect(p.getByRole('button', { name: `Toples berisi ${n} dari 10 bug` })).toBeVisible()
