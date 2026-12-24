import { jsPDF } from 'jspdf'
import { fmt } from './math'
import { accuracy, badges, countRight, dateLabel, levelInfo, titleOf, totalStats, type Player } from './model'

export async function downloadReport(p: Player) {
  const doc = new jsPDF({ format: 'a4', unit: 'mm', compress: true })
  const totals = totalStats(p)
  let y = 0
  const clean = (s: string) => s.replace(/[^\x20-\x7e\xa0-\xff]/g, ' ')
  function start() {
    doc.setFillColor(18, 49, 102).rect(0, 0, 210, 32, 'F')
    doc.setFillColor(255, 186, 39).rect(0, 32, 210, 1.4, 'F')
    doc
      .setTextColor(255, 223, 98)
      .setFontSize(18)
      .setFont('helvetica', 'bold')
      .text('NINJA MATH ADVENTURE', 16, 14)
    doc.setTextColor(255).setFontSize(11).text('Laporan Perkembangan Belajar', 16, 24)
    doc.setFontSize(10).text(clean(p.name) + '  |  ' + dateLabel(Date.now()), 194, 24, { align: 'right' })
    y = 44
  }
  function space(height: number) {
    if (y + height > 278) {
      doc.addPage()
      start()
    }
  }
  function heading(text: string) {
    space(21)
    doc.setFont('helvetica', 'bold').setTextColor(19, 66, 132).setFontSize(13).text(text, 16, y)
    doc.setDrawColor(176, 204, 239).line(16, y + 2.2, 194, y + 2.2)
    y += 9
  }
  function line(text: string, emphasis = false) {
    doc.setFont('helvetica', emphasis ? 'bold' : 'normal').setFontSize(10.5)
    const rows: string[] = doc.splitTextToSize(clean(text), 177)
    space(rows.length * 5.5 + 2)
    doc
      .setTextColor(33, 52, 87)
      .setFont('helvetica', emphasis ? 'bold' : 'normal')
      .setFontSize(10.5)
      .text(rows, 16, y)
    y += rows.length * 5.5 + 2
  }
  start()
  heading('Profil siswa')
  line(`${p.name}  |  ${titleOf(p)}  |  Level ${levelInfo(p.xp).level}`, true)
  line(
    `${fmt(p.xp)} XP    /    ${fmt(p.coins)} koin    /    ${p.stars} bintang    /    ${Object.keys(p.missions).length} dari 30 misi`
  )
  line(
    `Benar: ${totals.right}     Salah: ${totals.wrong}     Keberhasilan: ${accuracy(totals)}%     Rekor kuis: ${p.best} poin`
  )
  line(
    'Lencana: ' +
      badges
        .filter((b) => b.test(p))
        .map((b) => b.name)
        .join(', ')
  )
  y += 4
  heading('Penguasaan materi')
  for (const i of [0, 1, 3, 2]) {
    const stat = p.stats[i],
      total = stat.right + stat.wrong
    const name = ['Jarak', 'Berat', 'Volume', 'Ons'][i]
    line(
      `Konversi ${name}: ${total ? `${accuracy(stat)}%   (${stat.right} benar, ${stat.wrong} salah)` : 'Belum dikerjakan'}`
    )
  }
  line('Soal ons termasuk dalam materi berat. Nilai = jawaban benar dibagi seluruh jawaban x 100%.')
  y += 4
  heading('Soal yang sering dijawab salah')
  if (!p.mistakes.length) line('Belum ada jawaban salah.')
  p.mistakes.forEach((m) => line(`[${m.count}x] ${m.question}    Kunci: ${m.answer}`))
  y += 4
  heading('Riwayat dan perkembangan (terbaru dahulu)')
  if (!p.history.length) line('Belum ada sesi permainan.')
  p.history.forEach((r) => {
    const n = countRight(r.attempts)
    space(19)
    line(
      `${dateLabel(r.at)}  |  ${r.title}  |  ${r.quit ? 'Dihentikan' : r.win ? 'Menang' : 'Belum menang'}`,
      true
    )
    line(
      `Benar ${n} dari ${r.attempts.length} jawaban (${accuracy({ right: n, wrong: r.attempts.length - n })}%)    /    Skor: ${r.score}    /    +${r.xp} XP`
    )
  })
  const count = doc.getNumberOfPages()
  for (let i = 1; i <= count; i++) {
    doc.setPage(i).setTextColor(66, 91, 128).setFont('helvetica', 'normal').setFontSize(9)
    doc.text('Created by Wiyanto Abu Hanif', 16, 288)
    doc.text(`Halaman ${i} / ${count}`, 194, 288, { align: 'right' })
  }
  doc.save('Laporan-Ninja-' + p.name.replace(/[^a-zA-Z0-9]/g, '_') + '.pdf')
}
