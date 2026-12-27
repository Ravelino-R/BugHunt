import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { type Bahasa, teks } from '../teks/bahasa'
import type { Bidang } from '../toko/toko'

type Props = {
  aktif: boolean
  bahasa: Bahasa
  onSekali: () => void
  onPilih: (b: Bidang, el: HTMLElement) => void
  onMati: () => void
}

const bagian = (e: EventTarget | null) => (e instanceof Element ? e.closest<HTMLElement>('[data-bidang]') : null)

/** Cahaya yang mengikuti kursor, fokus papan ketik, atau ketukan, lalu memilih bagian toko. */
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
    let sebelumKetuk: HTMLElement | null = null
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

    const gerak = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      if (!aktif) return void (kursor.current = { x: e.clientX, y: e.clientY })
      ke(e.clientX, e.clientY)
      sorot(bagian(e.target))
    }
    addEventListener('pointermove', gerak, { passive: true })
    if (!aktif) return () => removeEventListener('pointermove', gerak)

    ke(kursor.current.x, kursor.current.y)
    const fokus = (e: FocusEvent) => {
      const el = bagian(e.target)
      if (!el) return
      const r = el.getBoundingClientRect()
      ke(r.x + r.width / 2, r.y + r.height / 2)
      sorot(el)
    }
    // Ketukan memindahkan fokus sebelum `click`, jadi sorotan lama dicatat lebih dulu.
    let sentuhan = false // tidak semua browser menyebut jenis penunjuk di `click`
    const tekan = (e: PointerEvent) => {
      sebelumKetuk = sorotan
      sentuhan = e.pointerType === 'touch'
    }
    const klik = (e: MouseEvent) => {
      const el = bagian(e.target)
      if (!el) return
      e.preventDefault()
      if (sentuhan && el !== sebelumKetuk) {
        ke(e.clientX, e.clientY)
        sorot(el)
        kabari.current.onSekali()
      } else pilih(el)
    }
    const tombol = (e: KeyboardEvent) => {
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
    addEventListener('click', klik)
    addEventListener('keydown', tombol)
    return () => {
      sorot(null)
      removeEventListener('pointermove', gerak)
      removeEventListener('focusin', fokus)
      removeEventListener('pointerdown', tekan, true)
      removeEventListener('click', klik)
      removeEventListener('keydown', tombol)
    }
  }, [aktif])

  return (
    <>
      <div ref={tirai} className="tirai" />
      <div ref={label} className="label" aria-hidden="true" hidden={!nama}>{nama && teks[bahasa].bidang[nama]}</div>
    </>
  )
}
