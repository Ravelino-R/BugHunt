import { type ReactNode, useEffect, useRef, useState } from 'react'
import { laporanMarkdown } from '../permainan/laporan'
import { type Permainan, skor } from '../permainan/permainan'
import { type Bahasa, isi, teks } from '../teks/bahasa'
import { daftarBug } from '../toko/bug'
import { jam } from './BukuTemuan'
import { GambarBug, ikutiKursor } from './Gambar'

export function Hasil({ s, bahasa, tombolBahasa, onUlang }: { s: Permainan; bahasa: Bahasa; tombolBahasa: ReactNode; onUlang: () => void }) {
  const t = teks[bahasa]
  const [salinan, setSalinan] = useState<'belum' | 'tersalin' | 'gagal'>('belum')
  const laporan = laporanMarkdown(s.temuan, bahasa)
  const n = s.temuan.length
  const judul = useRef<HTMLHeadingElement>(null)
  useEffect(ikutiKursor, [])
  useEffect(() => {
    judul.current?.focus()
    scrollTo(0, 0)
  }, [])

  const salin = async () => {
    try {
      await navigator.clipboard.writeText(laporan)
      setSalinan('tersalin')
    } catch {
      setSalinan('gagal')
    }
  }
  return (
    <main className="hasil">
      {tombolBahasa}
      <h1 ref={judul} tabIndex={-1}>{n === daftarBug.length ? t.layar.semuaKetemu : isi(t.layar.hasil, { n })}</h1>
      <p className="nilai"><strong>{skor(s)}</strong> <span>{t.layar.dari}</span></p>
      <p>{t.layar.waktu} {jam(s.detik)}. {t.layar.ditolak}: {s.ditolak}.</p>
      <div className="baris">
        {n > 0 && <button className="utama" onClick={salin}>{t.layar.salin}</button>}
        <button className={n > 0 ? '' : 'utama'} onClick={onUlang}>{t.layar.mainLagi}</button>
      </div>
      <p role="status">{salinan === 'tersalin' && t.layar.tersalin}</p>
      {salinan === 'gagal' && (
        <label className="salinan">{t.layar.gagalSalin}<textarea readOnly rows={10} value={laporan} onFocus={(e) => e.target.select()} /></label>
      )}
      <ul className="jawaban">
        {daftarBug.map((b, i) => {
          const temuan = s.temuan.find((x) => x.bug === b.id)
          return (
            <li key={b.id} className={temuan ? '' : 'lolos'}>
              <GambarBug n={i} />
              <div>
                <h2>{t.kejadian[b.id]}</h2>
                <p>{temuan ? `${t.layar.ditemukan}, ${isi(t.layar.poin, { n: temuan.poin })}` : t.layar.terlewat}. {t.laporan.keparahan}: {t.keparahan[b.keparahan]}.</p>
                <p>{t.layar.sebab}: {t.penjelasan[b.id]}</p>
                {!temuan && <p>{t.layar.caranya}: {t.petunjuk[b.id]}</p>}
              </div>
            </li>
          )
        })}
      </ul>
    </main>
  )
}
