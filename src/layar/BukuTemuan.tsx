import { type RefObject, useState } from 'react'
import { BATAS_JEJAK, type Permainan, type Perintah, bugBerikutnya, skor } from '../permainan/permainan'
import { type Bahasa, isi, teks } from '../teks/bahasa'
import type { IdAturan } from '../toko/bug'
import { Dialog } from './Dialog'
import { GambarSenter } from './Gambar'
import { Toples } from './Toples'

type Props = {
  s: Permainan
  bahasa: Bahasa
  senter: boolean
  sekali: boolean
  asal: RefObject<DOMRect | null>
  saklar: RefObject<HTMLButtonElement | null>
  onSenter: () => void
  kirim: (p: Perintah) => void
}

export const jam = (detik: number) =>
  `${String(Math.floor(detik / 60)).padStart(2, '0')}:${String(detik % 60).padStart(2, '0')}`

const layarSentuh = matchMedia('(pointer: coarse)').matches

export function BukuTemuan({ s, bahasa, senter, sekali, asal, saklar, onSenter, kirim }: Props) {
  const t = teks[bahasa]
  const [dialog, setDialog] = useState<'aturan' | 'petunjuk' | 'temuan' | 'ulang' | 'selesai' | null>(null)
  const [menu, setMenu] = useState(false)
  const tutup = () => setDialog(null)
  const berikutnya = bugBerikutnya(s)
  const terbuka = berikutnya && s.petunjuk.includes(berikutnya)

  const buka = (d: NonNullable<typeof dialog>) => (
    <button onClick={() => setDialog(d)}>{t.layar[d]}</button>
  )

  return (
    <aside className={menu ? 'buku terbuka' : 'buku'} aria-label={t.layar.buku}>
      <Toples bug={s.temuan.map((x) => x.bug)} asal={asal} bahasa={bahasa} />
      <p className="skor"><span>{t.layar.skor} {skor(s)}</span> <span>{t.layar.waktu} {jam(s.detik)}</span></p>
      <button ref={saklar} className="saklar" aria-pressed={senter} onClick={onSenter}>
        <GambarSenter />{senter ? t.layar.matikan : t.layar.nyalakan}
      </button>
      <div className="kabar">
        <p role="status">{kabar()}</p>
        {s.panduan && <button onClick={() => kirim({ p: 'lewati-panduan' })}>{t.layar.lewati}</button>}
      </div>
      <button className="buka-menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{t.layar.menu}</button>
      <div className="menu">
        {buka('aturan')}
        {buka('petunjuk')}
        {buka('temuan')}
        {buka('ulang')}
        {buka('selesai')}
      </div>

      {dialog === 'aturan' && (
        <Dialog judul={t.layar.aturan} onTutup={tutup}>
          <ul className="daftar">{(Object.keys(t.aturan) as IdAturan[]).map((a) => <li key={a}>{t.aturan[a]}</li>)}</ul>
          <footer><button className="utama" onClick={tutup}>{t.layar.tutup}</button></footer>
        </Dialog>
      )}
      {dialog === 'petunjuk' && berikutnya && (
        <Dialog judul={terbuka ? t.layar.petunjuk : t.layar.judulPetunjuk} onTutup={tutup}>
          <p>{terbuka ? t.petunjuk[berikutnya] : t.layar.infoPetunjuk}</p>
          <footer>
            <button key={String(terbuka)} autoFocus onClick={tutup}>{terbuka ? t.layar.tutup : t.layar.batal}</button>
            {!terbuka && <button className="utama" onClick={() => kirim({ p: 'petunjuk' })}>{t.layar.bukaPetunjuk}</button>}
          </footer>
        </Dialog>
      )}
      {dialog === 'temuan' && (
        <Dialog judul={t.layar.temuan} onTutup={tutup}>
          {s.temuan.length === 0 && <p>{t.layar.belumAda}</p>}
          <ul className="daftar">
            {s.temuan.map((x) => <li key={x.bug}>{t.kejadian[x.bug]} <b>{isi(t.layar.poin, { n: x.poin })}</b></li>)}
          </ul>
          {s.ditolak > 0 && <p className="bantuan">{t.layar.ditolak}: {s.ditolak}, {isi(t.layar.poin, { n: s.denda && -s.denda })}</p>}
          <footer><button className="utama" onClick={tutup}>{t.layar.tutup}</button></footer>
        </Dialog>
      )}
      {dialog === 'ulang' && (
        <Dialog judul={t.layar.judulUlang} onTutup={tutup}>
          <p>{t.layar.infoUlang}</p>
          <footer>
            <button onClick={tutup}>{t.layar.batal}</button>
            <button
              className="utama"
              onClick={() => {
                kirim({ p: 'ulang-toko' })
                tutup()
              }}
            >{t.layar.yaUlang}</button>
          </footer>
        </Dialog>
      )}
      {dialog === 'selesai' && (
        <Dialog judul={t.layar.judulSelesai} onTutup={tutup}>
          <p>{t.layar.infoSelesai}</p>
          <footer>
            <button onClick={tutup}>{t.layar.batal}</button>
            <button className="utama" onClick={() => kirim({ p: 'selesai' })}>{t.layar.yaSelesai}</button>
          </footer>
        </Dialog>
      )}
    </aside>
  )

  function kabar(): string {
    if (sekali) return t.layar.ketukLagi
    if (s.jejak.length >= BATAS_JEJAK && !senter) return t.layar.penuh
    const terakhir = s.temuan.at(-1)
    if (s.putusan?.hasil === 'diterima' && terakhir) {
      return isi(t.layar.tertangkap, { x: t.kejadian[terakhir.bug], n: terakhir.poin })
    }
    if (s.panduan) {
      const adaPayung = s.jejak.some((a) => a.j === 'tambah' && a.id === 'payung')
      if (!adaPayung) return t.layar.panduan1
      return senter ? (layarSentuh ? t.layar.panduan3Sentuh : t.layar.panduan3) : t.layar.panduan2
    }
    if (senter) return layarSentuh ? t.layar.sorotSentuh : t.layar.sorot
    return t.layar.belanja
  }
}
