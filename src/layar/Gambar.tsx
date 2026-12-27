import type { IdBarang } from '../toko/toko'

const barang: Record<IdBarang, React.ReactNode> = {
  kaos: <path d="M20 14l10-5c3 5 11 5 14 0l10 5 8 13-9 5-4-5v28H25V27l-4 5-9-5z" transform="translate(-5)" />,
  topi: <><path d="M17 42c0-16 6-25 15-25s15 9 15 25z" /><path d="M6 44c14-6 38-6 52 0-6 8-46 8-52 0z" /></>,
  tas: <><path d="M12 26h40l4 30H8z" /><path className="garis" d="M22 32V20c0-13 20-13 20 0v12" /></>,
  botol: <><path d="M26 7h12v8H26z" /><path d="M24 15h16c4 5 6 8 6 14v24c0 4-2 5-5 5H23c-3 0-5-1-5-5V29c0-6 2-9 6-14z" /><path className="celah" d="M18 33h28M18 46h28" /></>,
  payung: <><path d="M6 34C8 18 20 10 32 10s24 8 26 24c-5-4-11-4-15 0-4-4-17-4-22 0-4-4-10-4-15 0z" /><path className="garis" d="M32 32v19c0 8-10 8-10 1" /></>,
  kaki: <><path d="M24 8h18v26c0 4 1 6 5 8l5 3c5 4 3 11-3 11H34c-6 0-10-4-10-10z" /><path className="celah" d="M24 16h18" /></>,
  lampu: <><path d="M22 10h20l9 21H13z" /><path className="garis" d="M32 31v20" /><path d="M20 51h24v6H20z" /></>,
  buku: <><path d="M15 9h32c2 0 3 1 3 3v40c0 2-1 3-3 3H15z" /><path className="celah" d="M22 9v46M30 20h13M30 27h13" /></>,
}

export const GambarBarang = ({ id }: { id: IdBarang }) => (
  <svg className="gambar-barang" viewBox="0 0 64 64" aria-hidden="true">{barang[id]}</svg>
)

const badan = [
  'M32 10c16 0 21 12 21 25S45 58 32 58 11 48 11 35 16 10 32 10z',
  'M32 10c10 0 14 8 14 14 9 4 9 34-14 34S9 28 18 24c0-6 4-14 14-14z',
  'M16 14h32c6 8 6 44-16 44S10 22 16 14z',
]

/** Bug ke-`n` di daftar; warna dan bentuknya tetap untuk bug yang sama. */
export const GambarBug = ({ n }: { n: number }) => (
  <svg className="gambar-bug" viewBox="0 0 64 64" aria-hidden="true" style={{ '--warna': `var(--bug-${n % 5})` } as React.CSSProperties}>
    <path className="kaki" d="M14 26L5 19M12 36H2M14 46l-9 7M50 26l9-7M52 36h10M50 46l9 7M25 13l-5-9M39 13l5-9" />
    <path className="badan" d={badan[n % 3]} />
    <path className="kaki" d="M32 38v18" />
    <circle className="mata" cx="24" cy="27" r="7" />
    <circle className="mata" cx="40" cy="27" r="7" />
    <g className="pupil"><circle cx="24" cy="27" r="3.2" /><circle cx="40" cy="27" r="3.2" /></g>
  </svg>
)

export const GambarSenter = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 6h36v12L42 30v28H22V30L14 18z" /></svg>
)

export const GambarKeranjang = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M5 12h9l8 32h28l7-23H17" /><path d="M27 55h1M46 55h1" /></svg>
)

/** Semua mata bug di halaman melihat ke arah kursor. */
export function ikutiKursor(): () => void {
  let tunggu = 0
  const lihat = (e: PointerEvent) => {
    cancelAnimationFrame(tunggu)
    tunggu = requestAnimationFrame(() => {
      for (const p of document.querySelectorAll<SVGGElement>('.pupil')) {
        const r = p.ownerSVGElement!.getBoundingClientRect()
        const sudut = Math.atan2(e.clientY - r.y - r.height / 2, e.clientX - r.x - r.width / 2)
        p.style.transform = `translate(${Math.cos(sudut) * 3}px, ${Math.sin(sudut) * 3}px)`
      }
    })
  }
  addEventListener('pointermove', lihat, { passive: true })
  return () => {
    cancelAnimationFrame(tunggu)
    removeEventListener('pointermove', lihat)
  }
}
