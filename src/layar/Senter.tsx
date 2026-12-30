import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { type Bahasa, teks } from '../teks/bahasa'
import type { Bidang } from '../toko/toko'

type Props = {
  aktif: boolean
  bahasa: Bahasa
  onSekali: (ada: boolean) => void // layar sentuh: ada bagian yang disorot, tinggal diketuk
  onPilih: (b: Bidang, el: HTMLElement) => void
  onMati: () => void
}

const bagian = (e: EventTarget | null) => (e instanceof Element ? e.closest<HTMLElement>('[data-bidang]') : null)

const JARI = 72 // cahaya berada di atas ujung jari, supaya yang disorot tidak tertutup
const DEKAT = 40 // jarak terjauh bagian yang masih ikut tersorot jari
const TEPI = 64 // cahaya sedekat ini dengan tepi toko menggulir halaman

/** Ruang toko yang tidak tertutup judul di atas dan bilah buku temuan di bawah. */
function ruang() {
  const buku = document.querySelector('.buku')!
  return {
    atas: document.querySelector('.toko header')!.getBoundingClientRect().bottom,
    bawah: getComputedStyle(buku).position === 'fixed' ? buku.getBoundingClientRect().top : innerHeight,
  }
}

/** Bagian tepat di titik itu, atau yang terdekat dan tidak tertutup apa pun. */
function terdekat(x: number, y: number): HTMLElement | null {
  const tepat = bagian(document.elementFromPoint(x, y))
  if (tepat) return tepat
  let hasil: HTMLElement | null = null
  let jarak = DEKAT
  for (const el of document.querySelectorAll<HTMLElement>('.toko [data-bidang]')) {
    const r = el.getBoundingClientRect()
    const px = Math.max(r.left + 2, Math.min(x, r.right - 2))
    const py = Math.max(r.top + 2, Math.min(y, r.bottom - 2))
    const d = Math.hypot(px - x, py - y)
    if (d < jarak && bagian(document.elementFromPoint(px, py)) === el) {
      hasil = el
      jarak = d
    }
  }
  return hasil
}

/** Cahaya yang mengikuti kursor, jari, atau fokus papan ketik, lalu memilih bagian toko. */
export function Senter({ aktif, bahasa, onSekali, onPilih, onMati }: Props) {
  const tirai = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLDivElement>(null)
  const kursor = useRef({ x: innerWidth / 2, y: innerHeight / 3 })
  const [nama, setNama] = useState<Bidang | null>(null)
  const kabari = useRef({ onSekali, onPilih, onMati })
  kabari.current = { onSekali, onPilih, onMati }

  const letakkanLabel = () => {
    const { x, y } = kursor.current
    const kiri = Math.max(8, Math.min(x + 16, innerWidth - label.current!.offsetWidth - 8))
    label.current!.style.transform = `translate(${kiri}px, ${y < 150 ? y + 100 : y - 130}px)`
  }
  useLayoutEffect(letakkanLabel, [nama]) // lebarnya baru diketahui setelah namanya berganti

  useEffect(() => {
    let sorotan: HTMLElement | null = null
    const ke = (x: number, y: number) => {
      kursor.current = { x, y }
      tirai.current!.style.setProperty('--x', `${x}px`)
      tirai.current!.style.setProperty('--y', `${y}px`)
      letakkanLabel()
    }
    const sorot = (el: HTMLElement | null) => {
      if (el === sorotan) return
      sorotan?.classList.remove('sorot')
      el?.classList.add('sorot')
      sorotan = el
      setNama((el?.dataset.bidang as Bidang | undefined) ?? null)
    }
    const pilih = (el: HTMLElement) => {
      el.classList.remove('sorot')
      kabari.current.onPilih(el.dataset.bidang as Bidang, el)
    }

    const sorotJari = (x: number, y: number) => {
      ke(x, y)
      sorot(terdekat(x, y))
      kabari.current.onSekali(sorotan !== null)
    }

    // Satu jari menggerakkan cahaya. Dua jari tetap menggulir dan memperbesar halaman.
    let jari: { id: number; x: number; y: number; kiniX: number; kiniY: number; geser: boolean } | null = null
    let ketukan: { x: number; y: number } | null = null
    let bingkai = 0
    const ikutJari = () => {
      if (!jari) return
      const { bawah } = ruang()
      // Jaraknya mengecil di dasar layar, supaya cahaya tetap bisa sampai ke sana.
      const naik = Math.max(0, Math.min(JARI, Math.hypot(jari.kiniX - jari.x, jari.kiniY - jari.y), innerHeight - jari.kiniY))
      sorotJari(jari.kiniX, Math.max(10, Math.min(jari.kiniY - naik, bawah - 10)))
    }
    const gulirTepi = () => {
      if (!jari) return
      const { atas, bawah } = ruang()
      const { y } = kursor.current
      const turun = jari.kiniY > jari.y ? y - (bawah - TEPI) : 0
      const naik = jari.kiniY < jari.y ? atas + TEPI - y : 0
      const laju = turun > 0 ? turun : naik > 0 ? -naik : 0
      if (laju) {
        const lama = scrollY
        scrollBy({ top: Math.max(-14, Math.min(14, laju / 4)), behavior: 'instant' })
        if (scrollY !== lama) ikutJari()
      }
      bingkai = requestAnimationFrame(gulirTepi)
    }
    const lepas = (e: PointerEvent) => {
      if (e.pointerId !== jari?.id) return
      if (e.type === 'pointerup' && !jari.geser) ketukan = { x: e.clientX, y: e.clientY }
      jari = null
      cancelAnimationFrame(bingkai)
    }

    const gerak = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        if (e.pointerId !== jari?.id) return
        jari.kiniX = e.clientX
        jari.kiniY = e.clientY
        if (!jari.geser) {
          if (Math.hypot(e.clientX - jari.x, e.clientY - jari.y) < 8) return // masih ketukan
          jari.geser = true
          bingkai = requestAnimationFrame(gulirTepi)
        }
        return ikutJari()
      }
      if (!aktif) return void (kursor.current = { x: e.clientX, y: e.clientY })
      ke(e.clientX, e.clientY)
      sorot(bagian(e.target))
    }
    addEventListener('pointermove', gerak, { passive: true })
    if (!aktif) return () => removeEventListener('pointermove', gerak)

    ke(kursor.current.x, kursor.current.y)
    const fokus = (e: FocusEvent) => {
      const el = bagian(e.target)
      if (!el || sentuhan) return
      const r = el.getBoundingClientRect()
      ke(r.x + r.width / 2, r.y + r.height / 2)
      sorot(el)
    }
    let sentuhan = false
    const tekan = (e: PointerEvent) => {
      sentuhan = e.pointerType === 'touch'
      ketukan = null
      jari = null // jari kedua berarti menggulir atau memperbesar, bukan menyorot
      cancelAnimationFrame(bingkai)
      const el = e.target as Element
      if (!sentuhan || !e.isPrimary || !el.closest('.toko') || el.closest('button')) return // tombol bahasa tetap tombol
      jari = { id: e.pointerId, x: e.clientX, y: e.clientY, kiniX: e.clientX, kiniY: e.clientY, geser: false }
    }
    // Ketukan dibaca dari jari yang diangkat: browser bisa menelan `click` sesaat setelah geseran.
    const angkat = (e: TouchEvent) => {
      if (!ketukan) return
      const { x, y } = ketukan
      ketukan = null
      e.preventDefault() // tanpa `click` susulan yang mengenai laporan yang baru terbuka
      const el = bagian(document.elementFromPoint(x, y))
      // Ketukan pada cahaya menandai. Bagian lain di dekatnya tetap bisa dipilih.
      const jarak = Math.hypot(x - kursor.current.x, y - kursor.current.y)
      if (sorotan && (el === sorotan || jarak < (el ? 20 : 96))) pilih(sorotan)
      else sorotJari(x, y)
    }
    const klik = (e: MouseEvent) => {
      const el = bagian(e.target)
      if (!el) return
      e.preventDefault()
      pilih(el)
    }
    // Cahaya diam di layar saat toko digulir, jadi yang disorot ikut berganti.
    const gulir = () => {
      if (sentuhan && !jari) sorotJari(kursor.current.x, kursor.current.y)
    }
    const tombol = (e: KeyboardEvent) => {
      sentuhan = false
      if (document.querySelector('dialog[open]')) return // Esc milik dialog
      if (e.key === 'Escape') kabari.current.onMati()
      const el = bagian(document.activeElement)
      if (el && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        pilih(el)
      }
    }
    addEventListener('focusin', fokus)
    addEventListener('pointerdown', tekan, true)
    addEventListener('pointerup', lepas)
    addEventListener('pointercancel', lepas)
    addEventListener('touchend', angkat, { passive: false })
    addEventListener('click', klik)
    addEventListener('keydown', tombol)
    addEventListener('scroll', gulir, { passive: true })
    return () => {
      cancelAnimationFrame(bingkai)
      sorot(null)
      removeEventListener('pointermove', gerak)
      removeEventListener('focusin', fokus)
      removeEventListener('pointerdown', tekan, true)
      removeEventListener('pointerup', lepas)
      removeEventListener('pointercancel', lepas)
      removeEventListener('touchend', angkat)
      removeEventListener('click', klik)
      removeEventListener('keydown', tombol)
      removeEventListener('scroll', gulir)
    }
  }, [aktif])

  return (
    <>
      <div ref={tirai} className="tirai" />
      <div ref={label} className="label" aria-hidden="true" hidden={!nama}>{nama && teks[bahasa].bidang[nama]}</div>
    </>
  )
}
