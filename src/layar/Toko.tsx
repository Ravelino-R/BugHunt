import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { BATAS_JEJAK } from '../permainan/permainan'
import { type Bahasa, isi, namaDiKeranjang, rupiah, teks, tulisAksi } from '../teks/bahasa'
import { barang } from '../toko/barang'
import { semuaBug } from '../toko/bug'
import { type Aksi, type Bidang, type IdBarang, type Keadaan, PANJANG_ISIAN, lihat, pesan } from '../toko/toko'
import { GambarBarang, GambarKeranjang } from './Gambar'

type Props = {
  keadaan: Keadaan
  jejak: number
  bahasa: Bahasa
  menandai: boolean
  /** Bagian tempat bug yang sudah tertangkap sedang terlihat. */
  bertanda: Bidang[]
  tombolBahasa: ReactNode
  onAksi: (a: Aksi) => void
}

export function Toko({ keadaan, jejak, bahasa, menandai, bertanda, tombolBahasa, onAksi }: Props) {
  const v = lihat(keadaan, semuaBug)
  const kabar = pesan(keadaan)
  const t = teks[bahasa]
  const [cari, setCari] = useState(keadaan.cari)
  const [kupon, setKupon] = useState('')
  const [hp, setHp] = useState(keadaan.hp)
  const judulKeranjang = useRef<HTMLHeadingElement>(null)
  const penuh = jejak >= BATAS_JEJAK

  const terpesan = v.pesanan !== null
  useEffect(() => {
    if (terpesan) setHp('')
  }, [terpesan]) // hanya saat pesanan baru jadi, bukan tiap kali toko digambar ulang

  // Saat senter menyala, bagian toko menjadi tombol dan kendali toko berhenti bekerja.
  const mati = { inert: menandai, disabled: penuh }
  const tanda = (bidang: Bidang, label: string, kelas = '', disini = true, id?: IdBarang) => {
    const kena = disini && bertanda.includes(bidang)
    return {
      'data-bidang': bidang,
      'data-barang': id,
      className: `bagian ${kelas} ${kena ? 'kena' : ''}`,
      ...(menandai && { role: 'button', tabIndex: 0, 'aria-label': `${t.bidang[bidang]}: ${label}` }),
    }
  }
  const tekan = (aksi: Aksi, isiTombol: string) => (
    <button {...mati} aria-label={tulisAksi(aksi, bahasa)} onClick={() => {
      onAksi(aksi)
      if (aksi.j === 'hapus') judulKeranjang.current?.focus() // tombolnya ikut hilang
    }}>{isiTombol}</button>
  )
  const kirim = (lakukan: () => void) => (e: FormEvent) => {
    e.preventDefault()
    if (!menandai && !penuh) lakukan()
  }

  return (
    <main className="toko">
      <header>
        <h1>Toko Rimba</h1>
        {tombolBahasa}
        <p {...tanda('lencana', String(v.lencana), 'lencana')}><GambarKeranjang /><span className="tersembunyi">{t.layar.keranjang}</span> <b>{v.lencana}</b></p>
        <p className="pesan" role="status">{kabar && <span key={jejak}>{t.pesan[kabar]}</span>}</p>
      </header>

      <section className="katalog">
        <form className="baris" onSubmit={kirim(() => onAksi({ j: 'cari', teks: cari }))}>
          <input {...mati} aria-label={t.layar.cariBarang} placeholder={t.layar.cariBarang} maxLength={PANJANG_ISIAN} value={cari} onChange={(e) => setCari(e.target.value)} />
          <button {...mati}>{t.layar.cari}</button>
          {keadaan.urut === 'bawaan'
            ? <button type="button" {...mati} onClick={() => onAksi({ j: 'urut', cara: 'termurah' })}>{t.layar.termurah}</button>
            : <button type="button" {...mati} onClick={() => onAksi({ j: 'urut', cara: 'bawaan' })}>{t.layar.urutanAwal}</button>}
        </form>
        {v.katalog.length === 0 && <p {...tanda('katalog', t.layar.tidakAda, 'nihil')}>{t.layar.tidakAda}</p>}
        <ul className="rak">
          {v.katalog.map((id, i) => {
            const nama = barang[id].nama[bahasa]
            return (
              <li key={id}>
                <div {...tanda('katalog', nama, 'barang', i === 0)}>
                  <span className="bingkai"><GambarBarang id={id} /></span>
                  <b>{nama}</b>
                  <span>{rupiah(barang[id].harga, bahasa)}</span>
                </div>
                <span {...tanda('stok', `${nama} ${v.stok[id]}`, 'stok', v.stok[id] < 0, id)}>{t.layar.stok} {v.stok[id]}</span>
                {tekan({ j: 'tambah', id }, t.layar.tambah)}
              </li>
            )
          })}
        </ul>
      </section>

      <section className="keranjang">
        <h2 ref={judulKeranjang} tabIndex={-1}>{t.layar.keranjang}</h2>
        {v.jumlah.length === 0 && <p className="nihil">{t.layar.keranjangKosong}</p>}
        <ul className="isi">
          {v.jumlah.map(({ id, jumlah }, i) => {
            const { salah } = v.nama[i]!
            const nama = namaDiKeranjang(id, salah, bahasa)
            return (
              <li key={id}>
                <b {...tanda('nama', nama, 'nama', salah, id)}>{nama}</b>
                <span className="jumlah">
                  {tekan({ j: 'minus', id }, '-')}
                  <span {...tanda('jumlah', `${nama} ${jumlah}`, '', jumlah > v.stok[id], id)}>{jumlah}</span>
                  {tekan({ j: 'plus', id }, '+')}
                </span>
                {tekan({ j: 'hapus', id }, t.layar.hapus)}
              </li>
            )
          })}
        </ul>
        <form onSubmit={kirim(() => onAksi({ j: 'kupon', teks: kupon }))}>
          <small id="info-kupon">{t.layar.infoKupon}</small>
          <div className="baris">
            <input {...mati} aria-label={t.layar.kupon} aria-describedby="info-kupon" placeholder={t.layar.kupon} maxLength={PANJANG_ISIAN} autoComplete="off" value={kupon} onChange={(e) => setKupon(e.target.value)} />
            <button {...mati}>{t.layar.pakai}</button>
          </div>
        </form>
        <div className="hitungan">
          {(['subtotal', 'potongan', 'ongkir', 'total'] as const).map((b) => (
            <p key={b} {...tanda(b, rupiah(v[b], bahasa), b)}><span>{t.bidang[b]}</span> <span>{rupiah(v[b], bahasa)}</span></p>
          ))}
        </div>
        <form
          onSubmit={kirim(() => {
            if (hp.trim() !== keadaan.hp) onAksi({ j: 'hp', teks: hp })
            onAksi({ j: 'bayar' })
          })}
        >
          <small id="info-hp">{t.layar.infoHp}</small>
          <div className="baris">
            <input {...mati} aria-label={t.layar.hp} aria-describedby="info-hp" placeholder={t.layar.hp} maxLength={PANJANG_ISIAN} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} />
            <button {...mati} className="bayar">{t.layar.bayar}</button>
          </div>
        </form>
        {v.pesanan && (
          <p {...tanda('pesanan', v.pesanan.hp, 'pesanan')}>
            {isi(t.layar.pesanan, { total: rupiah(v.pesanan.total, bahasa), hp: v.pesanan.hp })}
          </p>
        )}
      </section>
    </main>
  )
}
