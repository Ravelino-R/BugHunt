import { useEffect, useReducer, useRef, useState } from 'react'
import { ubah } from '../permainan/permainan'
import { baca, tulis } from '../permainan/simpanan'
import { type Bahasa, bahasaAwal, simpanBahasa, teks } from '../teks/bahasa'
import { cariBug, semuaBug, tampak } from '../toko/bug'
import { type Bidang, type IdBarang, jalankan } from '../toko/toko'
import { BukuTemuan } from './BukuTemuan'
import { FormLaporan } from './FormLaporan'
import { Hasil } from './Hasil'
import { Pembuka } from './Pembuka'
import { Senter } from './Senter'
import { Toko } from './Toko'

export function App() {
  const [s, kirim] = useReducer(ubah, undefined, baca)
  const [bahasa, setBahasa] = useState(bahasaAwal)
  const [senter, setSenter] = useState(false)
  const [sekali, setSekali] = useState(false) // layar sentuh: sudah disorot, belum ditandai
  const [form, setForm] = useState<{ bidang: Bidang; barang?: IdBarang } | null>(null)
  const [ronde, setRonde] = useState(0) // isian toko ikut kosong saat toko diulang
  const asal = useRef<DOMRect | null>(null) // tempat bug melompat keluar
  const saklar = useRef<HTMLButtonElement>(null)
  const { layar } = teks[bahasa]

  useEffect(() => tulis(s), [s])
  useEffect(() => {
    document.documentElement.lang = bahasa
    document.title = layar.judulHalaman
  }, [bahasa, layar])
  useEffect(() => {
    if (s.tahap !== 'main') return
    const jam = setInterval(() => document.visibilityState === 'visible' && kirim({ p: 'detik' }), 1000)
    return () => clearInterval(jam)
  }, [s.tahap])

  useEffect(() => {
    if (s.putusan?.hasil === 'diterima') setForm(null)
  }, [s.putusan])

  function gantiBahasa() {
    const baru: Bahasa = bahasa === 'id' ? 'en' : 'id'
    setBahasa(baru)
    simpanBahasa(baru)
    const alamat = new URL(location.href)
    if (alamat.searchParams.has('lang')) {
      alamat.searchParams.set('lang', baru)
      history.replaceState(null, '', alamat)
    }
  }
  const nyalakan = (nyala: boolean) => {
    setSenter(nyala)
    setSekali(false)
    if (nyala) kirim({ p: 'tandai' })
  }

  const tombolBahasa = (
    <button className="bahasa" lang={bahasa === 'id' ? 'en' : 'id'} onClick={gantiBahasa}>
      {layar.gantiBahasa}
    </button>
  )
  if (s.tahap === 'pembuka') {
    return <Pembuka bahasa={bahasa} tombolBahasa={tombolBahasa} onMulai={() => kirim({ p: 'mulai' })} />
  }
  if (s.tahap === 'hasil') {
    return <Hasil s={s} bahasa={bahasa} tombolBahasa={tombolBahasa} onUlang={() => kirim({ p: 'main-lagi' })} />
  }
  return (
    <div className={senter ? 'meja redup' : 'meja'}>
      <Toko
        key={ronde}
        keadaan={jalankan(s.jejak, semuaBug)}
        jejak={s.jejak.length}
        bahasa={bahasa}
        menandai={senter}
        bertanda={s.temuan.map((t) => cariBug(t.bug)).filter((b) => tampak(b.id, s.jejak, b.bidang[0]!)).map((b) => b.bidang[0]!)}
        tombolBahasa={tombolBahasa}
        onAksi={(aksi) => kirim({ p: 'aksi', aksi })}
      />
      <Senter
        aktif={senter}
        bahasa={bahasa}
        onSekali={() => setSekali(true)}
        onMati={() => {
          nyalakan(false)
          saklar.current?.focus()
        }}
        onPilih={(bidang, el) => {
          asal.current = el.getBoundingClientRect()
          setSenter(false)
          setSekali(false)
          setForm({ bidang, barang: el.dataset.barang as IdBarang | undefined })
        }}
      />
      <BukuTemuan
        s={s}
        bahasa={bahasa}
        senter={senter}
        sekali={sekali}
        asal={asal}
        saklar={saklar}
        onSenter={() => nyalakan(!senter)}
        kirim={(p) => {
          kirim(p)
          if (p.p === 'selesai') nyalakan(false)
          if (p.p === 'ulang-toko') setRonde((n) => n + 1)
        }}
      />
      {form && (
        <FormLaporan
          {...form}
          s={s}
          bahasa={bahasa}
          onKirim={(laporan) => kirim({ p: 'lapor', laporan })}
          kembali={saklar} // bagian yang ditandai bukan tombol lagi
          onTutup={() => setForm(null)}
        />
      )}
    </div>
  )
}
