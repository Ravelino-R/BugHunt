import { type Bahasa, teks, tulisAksi } from '../teks/bahasa'
import { cariBug } from '../toko/bug'
import type { Aksi } from '../toko/toko'
import { langkahTerpilih } from './nilai'
import type { Temuan } from './permainan'

// Isian pemain tidak boleh menjadi judul, tautan, atau HTML di tempat laporan ditempel.
const aman = (isi: string) => isi.replace(/\s+/g, ' ').replace(/[\\`*_[\]()<>#|~]/g, '\\$&')
const amankan = (a: Aksi): Aksi => ('teks' in a ? { ...a, teks: aman(a.teks) } : a)

export function laporanMarkdown(temuan: readonly Temuan[], b: Bahasa): string {
  const t = teks[b]
  const satu = ({ bug, laporan }: Temuan, i: number) => {
    const { aturan, keparahan } = cariBug(bug)
    return [
      `## ${i + 1}. ${t.kejadian[bug]}`,
      `- ${t.laporan.keparahan}: ${t.keparahan[keparahan]}\n- ${t.laporan.bagian}: ${t.bidang[laporan.bidang]}`,
      `**${t.laporan.langkah}**`,
      langkahTerpilih(laporan).map((a, n) => `${n + 1}. ${tulisAksi(amankan(a), b)}`).join('\n'),
      `**${t.laporan.seharusnya}:** ${t.aturan[aturan]}`,
      `**${t.laporan.terjadi}:** ${t.kejadian[bug]}`,
    ].join('\n\n')
  }
  return [`# ${t.laporan.judul}`, ...temuan.map(satu)].join('\n\n') + '\n'
}
