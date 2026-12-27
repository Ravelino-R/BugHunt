import { type ReactNode, useEffect } from 'react'
import { type Bahasa, teks } from '../teks/bahasa'
import { GambarBug, ikutiKursor } from './Gambar'

export function Pembuka({ bahasa, tombolBahasa, onMulai }: { bahasa: Bahasa; tombolBahasa: ReactNode; onMulai: () => void }) {
  const { layar } = teks[bahasa]
  useEffect(ikutiKursor, [])
  return (
    <main className="pembuka">
      {tombolBahasa}
      <div className="kawanan">{[0, 1, 2, 3, 4].map((n) => <GambarBug key={n} n={n} />)}</div>
      <h1>{layar.judul}</h1>
      <p>{layar.ajakan}</p>
      <button className="utama" onClick={onMulai}>{layar.mulai}</button>
    </main>
  )
}
