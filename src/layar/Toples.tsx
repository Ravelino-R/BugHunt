import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react'
import { type Bahasa, isi, teks } from '../teks/bahasa'
import { daftarBug } from '../toko/bug'
import type { IdBug } from '../toko/toko'
import { GambarBug, ikutiKursor } from './Gambar'

const diam = () => matchMedia('(prefers-reduced-motion: reduce)').matches
type Gerak = { x: number; y: number; vx: number; vy: number }

/** Bug yang tertangkap. Bug baru terbang dari `asal`, tempatnya di toko. */
export function Toples({ bug, asal, bahasa }: { bug: IdBug[]; asal: RefObject<DOMRect | null>; bahasa: Bahasa }) {
  const ruang = useRef<HTMLSpanElement>(null)
  const gerak = useRef(new Map<IdBug, Gerak>())
  const kaget = useRef(0)

  useLayoutEffect(() => {
    const wadah = ruang.current!
    const lama = gerak.current.size
    bug.forEach((id, i) => {
      if (gerak.current.has(id)) return
      const el = wadah.children[i] as HTMLElement
      const ukuran = el.offsetWidth
      const m = {
        x: Math.random() * Math.max(0, wadah.clientWidth - ukuran),
        y: Math.random() * Math.max(0, wadah.clientHeight - ukuran),
        vx: i % 2 ? 0.5 : -0.5,
        vy: 0.35,
      }
      gerak.current.set(id, m)
      el.style.transform = `translate(${m.x}px, ${m.y}px)`
      // Isi simpanan tidak diterbangkan saat halaman dibuka.
      if (i >= lama && asal.current && !diam()) terbangkan(el, asal.current, wadah.getBoundingClientRect(), m)
    })
    asal.current = null
  }, [bug.length])

  useEffect(ikutiKursor, [])
  useEffect(() => {
    if (diam()) return
    let bingkai = 0
    const langkah = () => {
      const wadah = ruang.current!
      const cepat = performance.now() < kaget.current ? 7 : 1
      bug.forEach((id, i) => {
        const m = gerak.current.get(id)
        const el = wadah.children[i] as HTMLElement | undefined
        if (!m || !el) return
        const [lebar, tinggi] = [wadah.clientWidth - el.offsetWidth, wadah.clientHeight - el.offsetHeight]
        m.x += m.vx * cepat
        m.y += m.vy * cepat
        if (m.x < 0 || m.x > lebar) m.vx = m.x < 0 ? Math.abs(m.vx) : -Math.abs(m.vx)
        if (m.y < 0 || m.y > tinggi) m.vy = m.y < 0 ? Math.abs(m.vy) : -Math.abs(m.vy)
        m.x = Math.max(0, Math.min(lebar, m.x))
        m.y = Math.max(0, Math.min(tinggi, m.y))
        el.style.transform = `translate(${m.x}px, ${m.y}px) rotate(${m.vx * 16}deg)`
      })
      bingkai = requestAnimationFrame(langkah)
    }
    langkah()
    return () => cancelAnimationFrame(bingkai)
  }, [bug.length])

  return (
    <button
      className="toples"
      aria-label={isi(teks[bahasa].layar.toples, { n: bug.length })}
      onClick={() => {
        kaget.current = performance.now() + 900
      }}
    >
      <span className="tutup" />
      <span className="kaca">
        <span className="ruang" ref={ruang}>
          {bug.map((id) => (
            <span key={id} className="penghuni"><GambarBug n={daftarBug.findIndex((b) => b.id === id)} /></span>
          ))}
        </span>
        <strong>{bug.length}/10</strong>
      </span>
    </button>
  )
}

function terbangkan(el: HTMLElement, dari: DOMRect, wadah: DOMRect, ke: Gerak) {
  const bayangan = document.createElement('span')
  bayangan.className = 'terbang'
  bayangan.append(el.firstElementChild!.cloneNode(true))
  document.body.append(bayangan)
  el.style.opacity = '0'
  const u = el.offsetWidth
  const [x0, y0] = [dari.x + dari.width / 2 - u / 2, dari.y + dari.height / 2 - u / 2]
  const [x1, y1] = [wadah.x + ke.x, wadah.y + ke.y]
  const animasi = bayangan.animate(
    [
      { transform: `translate(${x0}px, ${y0}px) scale(0.2)` },
      { transform: `translate(${x0}px, ${y0 - 40}px) scale(1.7) rotate(-12deg)`, offset: 0.3 },
      { transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - 60}px) scale(1.3) rotate(160deg)`, offset: 0.65 },
      { transform: `translate(${x1}px, ${y1}px) rotate(360deg)` },
    ],
    { duration: 1100, easing: 'ease-in-out' },
  )
  void animasi.finished.finally(() => {
    bayangan.remove()
    el.style.opacity = ''
  })
}
