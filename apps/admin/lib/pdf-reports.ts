import { PDFDocument, StandardFonts, rgb, type PDFFont } from 'pdf-lib'

const BROWN = rgb(0.42, 0.34, 0.27)
const GOLD = rgb(0.79, 0.66, 0.49)
const GREY = rgb(0.4, 0.4, 0.4)
const LINE = rgb(0.85, 0.82, 0.78)

// Standard PDF fonts only cover Latin-1 → replace other characters.
function clean(text: string): string {
  const map: Record<string, string> = { 'ł': 'l', 'Ł': 'L', '–': '-', '—': '-', '•': '·', '€': 'EUR' }
  return Array.from((text ?? '').normalize('NFC'))
    .map((ch) => {
      if (map[ch]) return map[ch]
      if (ch.charCodeAt(0) <= 255) return ch
      const base = ch.normalize('NFD').replace(/[̀-ͯ]/g, '')
      return base.length === 1 && base.charCodeAt(0) <= 255 ? base : '?'
    })
    .join('')
}

function fit(font: PDFFont, text: string, size: number, maxWidth: number) {
  let t = clean(text)
  if (font.widthOfTextAtSize(t, size) <= maxWidth) return t
  while (t.length > 1 && font.widthOfTextAtSize(t + '...', size) > maxWidth) t = t.slice(0, -1)
  return t + '...'
}

export function downloadPdf(bytes: Uint8Array, filename: string) {
  const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank') // opens in the browser viewer → can print or save from there
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export interface Column {
  header: string
  width: number // relative
  align?: 'left' | 'right'
}

/** Landscape A4 table report with header, summary lines and page numbers. */
export async function tableReportPdf(opts: {
  title: string
  subtitle?: string
  columns: Column[]
  rows: string[][]
  summary?: string[]
}): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  doc.setTitle(opts.title)
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const serif = await doc.embedFont(StandardFonts.TimesRomanBold)
  const W = 842
  const H = 595
  const M = 40
  const totalW = opts.columns.reduce((s, c) => s + c.width, 0)
  const colW = opts.columns.map((c) => ((W - 2 * M) * c.width) / totalW)
  const rowH = 20
  const pages: ReturnType<typeof doc.addPage>[] = []

  const newPage = () => {
    const page = doc.addPage([W, H])
    pages.push(page)
    return page
  }
  const drawHeader = (page: ReturnType<typeof newPage>, y: number) => {
    let x = M
    opts.columns.forEach((c, i) => {
      const t = clean(c.header)
      const tx = c.align === 'right' ? x + colW[i] - 4 - bold.widthOfTextAtSize(t, 8.5) : x + 4
      page.drawText(t, { x: tx, y: y - 14, size: 8.5, font: bold, color: BROWN })
      x += colW[i]
    })
    page.drawLine({ start: { x: M, y: y - 20 }, end: { x: W - M, y: y - 20 }, thickness: 1, color: GOLD })
    return y - 20
  }

  let page = newPage()
  page.drawText('SanaBalance', { x: M, y: H - 50, size: 22, font: serif, color: BROWN })
  page.drawText(clean(opts.title), { x: M, y: H - 72, size: 13, font: bold, color: BROWN })
  const stamp = new Date().toLocaleDateString('de-CH') + ' ' + new Date().toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' })
  const sub = clean([opts.subtitle, `Erstellt am ${stamp}`].filter(Boolean).join('  ·  '))
  page.drawText(sub, { x: M, y: H - 88, size: 9, font, color: GREY })
  let y = drawHeader(page, H - 100)

  for (const row of opts.rows) {
    if (y - rowH < 55) {
      page = newPage()
      y = drawHeader(page, H - M)
    }
    let x = M
    row.forEach((cell, i) => {
      const t = fit(font, cell, 8.5, colW[i] - 8)
      const tx = opts.columns[i].align === 'right' ? x + colW[i] - 4 - font.widthOfTextAtSize(t, 8.5) : x + 4
      page.drawText(t, { x: tx, y: y - 14, size: 8.5, font, color: rgb(0.1, 0.1, 0.1) })
      x += colW[i]
    })
    page.drawLine({ start: { x: M, y: y - rowH }, end: { x: W - M, y: y - rowH }, thickness: 0.4, color: LINE })
    y -= rowH
  }
  if (opts.rows.length === 0) page.drawText('Keine Einträge', { x: M + 4, y: y - 16, size: 10, font, color: GREY })

  if (opts.summary?.length) {
    const need = opts.summary.length * 16 + 20
    if (y - need < 40) {
      page = newPage()
      y = H - M
    }
    y -= 18
    for (const line of opts.summary) {
      page.drawText(clean(line), { x: M, y, size: 10, font: bold, color: BROWN })
      y -= 16
    }
  }

  pages.forEach((p, i) =>
    p.drawText(`Seite ${i + 1} / ${pages.length}`, { x: W - M - 60, y: 22, size: 8, font, color: GREY }),
  )
  return doc.save()
}

export interface AppointmentDoc {
  service: string
  duration: number
  price: number
  date: string
  time: string
  client: string
  email: string
  phone: string
  payment: string
  status: string
  notes: string
  id: string
}

/** Portrait A4 one-pager for a single appointment. */
export async function appointmentPdf(a: AppointmentDoc): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  doc.setTitle(`Termin ${a.date} ${a.time}`)
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const serif = await doc.embedFont(StandardFonts.TimesRomanBold)
  const W = 595
  const H = 842
  const M = 55
  const page = doc.addPage([W, H])
  page.drawRectangle({ x: 0, y: H - 110, width: W, height: 110, color: BROWN })
  page.drawText('SanaBalance', { x: M, y: H - 60, size: 28, font: serif, color: rgb(1, 1, 1) })
  page.drawText('Massagen · Grabs SG', { x: M, y: H - 85, size: 10, font, color: rgb(0.93, 0.87, 0.76) })
  page.drawText('Termin', { x: M, y: H - 160, size: 20, font: serif, color: BROWN })

  const rows: [string, string][] = [
    ['Leistung', `${a.service}${a.duration ? ` (${a.duration} Min.)` : ''}`],
    ['Datum', a.date],
    ['Uhrzeit', a.time],
    ['Preis', `${a.price} CHF`],
    ['Zahlung', a.payment],
    ['Status', a.status],
    ['Kunde/in', a.client],
    ['E-Mail', a.email || '-'],
    ['Telefon', a.phone || '-'],
    ['Notiz', a.notes || '-'],
  ]
  let y = H - 200
  for (const [k, v] of rows) {
    page.drawText(clean(k), { x: M, y, size: 9, font: bold, color: GREY })
    page.drawText(fit(font, v, 12, W - 2 * M - 120), { x: M + 120, y, size: 12, font, color: rgb(0.1, 0.1, 0.1) })
    page.drawLine({ start: { x: M, y: y - 9 }, end: { x: W - M, y: y - 9 }, thickness: 0.5, color: LINE })
    y -= 34
  }
  page.drawText(clean(`Termin-ID: ${a.id}`), { x: M, y: 50, size: 7.5, font, color: GREY })
  page.drawText('www.sanabalance.ch · Telefon / WhatsApp 079 480 50 18', { x: M, y: 38, size: 8, font, color: GREY })
  return doc.save()
}
