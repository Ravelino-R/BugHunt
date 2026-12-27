import { type ReactNode, type RefObject, useRef, useState } from 'react'
import { type IdKejadian, type Laporan, pilihanKejadian } from '../permainan/nilai'
import type { Permainan } from '../permainan/permainan'
import { type Bahasa, isi, teks, tulisAksi } from '../teks/bahasa'
import type { IdAturan } from '../toko/bug'
import type { Bidang, IdBarang } from '../toko/toko'
import { Dialog } from './Dialog'

type Props = {
  bidang: Bidang
  barang?: IdBarang
  s: Permainan
  bahasa: Bahasa
  kembali: RefObject<HTMLButtonElement | null>
  onKirim: (l: Laporan) => void
  onTutup: () => void
}

export function FormLaporan({ bidang, barang, s, bahasa, kembali, onKirim, onTutup }: Props) {
  const t = teks[bahasa]
  const [kejadian, setKejadian] = useState<IdKejadian | null>(null)
  const [aturan, setAturan] = useState<IdAturan | null>(null)
  const [langkah, setLangkah] = useState<number[]>([])
  const terakhir = useRef('') // klik ganda tidak mengirim laporan salah yang sama dua kali
  const { jejak, putusan } = s
  const semua = langkah.length === jejak.length

  const tolak = { 'sesuai-aturan': t.layar.tolakAturan, akibat: t.layar.tolakAkibat, penjelasan: t.layar.tolakPenjelasan, langkah: t.layar.tolakLangkah }
  const potong = putusan?.hasil === 'ditolak' && putusan.potong ? ` ${isi(t.layar.poin, { n: -putusan.potong })}.` : ''
  const jawaban = putusan?.hasil === 'ditolak' ? tolak[putusan.alasan] + potong : putusan?.hasil === 'sudah' ? t.layar.sudah : ''

  const pilihan = <T extends string>(nama: string, daftar: T[], isiTeks: Record<T, string>, kini: T | null, pilih: (x: T) => void): ReactNode =>
    daftar.map((id) => (
      <label key={id}><input type="radio" name={nama} checked={kini === id} onChange={() => pilih(id)} /><span>{isiTeks[id]}</span></label>
    ))

  return (
    <Dialog lebar kembali={kembali} judul={isi(t.layar.laporkan, { x: t.bidang[bidang] })} onTutup={onTutup}>
      {s.panduan && bidang === 'nama' && <p className="bantuan">{t.layar.panduan4}</p>}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const isian = JSON.stringify([kejadian, aturan, langkah])
          if (!kejadian || !aturan || !langkah.length || isian === terakhir.current) return
          terakhir.current = isian
          onKirim({ bidang, barang, kejadian, aturan, jejak, langkah })
        }}
      >
        <div className="kolom">
          <fieldset>
            <legend>{t.layar.tanyaKejadian}</legend>
            {pilihan('kejadian', pilihanKejadian(bidang), t.kejadian, kejadian, setKejadian)}
          </fieldset>
          <fieldset>
            <legend>{t.layar.tanyaLangkah}</legend>
            {jejak.length === 0 ? <p>{t.layar.tanpaLangkah}</p> : <p>{t.layar.infoLangkah}</p>}
            {jejak.map((a, i) => (
              <label key={i}>
                <input
                  type="checkbox"
                  checked={langkah.includes(i)}
                  onChange={() => setLangkah((l) => (l.includes(i) ? l.filter((x) => x !== i) : [...l, i]))}
                />
                <span>{tulisAksi(a, bahasa)}</span>
              </label>
            ))}
            {jejak.length > 0 && (
              <button type="button" onClick={() => setLangkah(semua ? [] : jejak.map((_, i) => i))}>
                {semua ? t.layar.kosongkan : t.layar.pilihSemua}
              </button>
            )}
          </fieldset>
        </div>
        <fieldset>
          <legend>{t.layar.tanyaAturan}</legend>
          {pilihan('aturan', Object.keys(t.aturan) as IdAturan[], t.aturan, aturan, setAturan)}
        </fieldset>
        <footer>
          <p role="status">{jawaban && <span key={s.ditolak}>{jawaban}</span>}</p>
          <button type="button" onClick={onTutup}>{t.layar.batal}</button>
          <button className="utama" disabled={!kejadian || !aturan || !langkah.length}>{t.layar.kirim}</button>
        </footer>
      </form>
    </Dialog>
  )
}
