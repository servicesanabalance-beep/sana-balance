import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'

export interface VoucherPdfData {
  code: string
  amountChf: number
  serviceName: string
  recipientName?: string | null
  buyerName: string
  issuedAt: Date
}

const GREEN = rgb(0.098, 0.239, 0.2)
const GREEN_SOFT = rgb(0.47, 0.6, 0.54)
const GOLD = rgb(0.79, 0.62, 0.3)
const GOLD_LIGHT = rgb(0.86, 0.76, 0.52)
const CREAM = rgb(0.973, 0.953, 0.9)
const WHITE = rgb(1, 1, 1)

// Standard PDF fonts only cover Latin-1: keep German umlauts, drop everything else gracefully.
function clean(text: string): string {
  return Array.from(text.normalize('NFC'))
    .map((ch) => {
      if (ch.charCodeAt(0) <= 255) return ch
      const map: Record<string, string> = { 'ł': 'l', 'Ł': 'L', 'đ': 'd', 'Đ': 'D', 'ø': 'o', 'Ø': 'O' }
      if (map[ch]) return map[ch]
      const base = ch.normalize('NFD').replace(/[̀-ͯ]/g, '')
      return base.charCodeAt(0) <= 255 && base.length === 1 ? base : '?'
    })
    .join('')
}

function centered(page: PDFPage, text: string, font: PDFFont, size: number, cx: number, y: number, color = GREEN) {
  const t = clean(text)
  page.drawText(t, { x: cx - font.widthOfTextAtSize(t, size) / 2, y, size, font, color })
}

function fitSize(font: PDFFont, text: string, size: number, maxWidth: number) {
  const t = clean(text)
  while (size > 7 && font.widthOfTextAtSize(t, size) > maxWidth) size -= 0.5
  return size
}

function field(page: PDFPage, label: string, value: string, x: number, y: number, w: number, bold: PDFFont, serif: PDFFont) {
  page.drawText(clean(label), { x, y: y + 22, size: 7.5, font: bold, color: GREEN })
  const v = clean(value)
  if (v) {
    const size = fitSize(serif, v, 13, w)
    page.drawText(v, { x, y: y + 5, size, font: serif, color: GREEN })
  }
  page.drawLine({ start: { x, y }, end: { x: x + w, y }, thickness: 0.8, color: GREEN_SOFT })
}

function eucalyptus(page: PDFPage, x0: number, y0: number, x1: number, y1: number) {
  page.drawLine({ start: { x: x0, y: y0 }, end: { x: x1, y: y1 }, thickness: 0.9, color: GOLD_LIGHT })
  const n = 5
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1)
    const cx = x0 + (x1 - x0) * t
    const cy = y0 + (y1 - y0) * t
    const s = 1 - t * 0.35
    page.drawEllipse({ x: cx - 12 * s, y: cy + 6 * s, xScale: 13 * s, yScale: 6.5 * s, color: GREEN_SOFT, borderColor: GOLD_LIGHT, borderWidth: 0.6 })
    page.drawEllipse({ x: cx + 12 * s, y: cy - 3 * s, xScale: 13 * s, yScale: 6.5 * s, color: GREEN_SOFT, borderColor: GOLD_LIGHT, borderWidth: 0.6 })
  }
}

export async function buildVoucherPdf(d: VoucherPdfData): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  doc.setTitle(`SanaBalance Gutschein ${d.code}`)
  doc.setAuthor('SanaBalance Massagen')
  const W = 842
  const H = 595
  const page = doc.addPage([W, H])
  const serif = await doc.embedFont(StandardFonts.TimesRoman)
  const serifBold = await doc.embedFont(StandardFonts.TimesRomanBold)
  const sans = await doc.embedFont(StandardFonts.Helvetica)
  const sansBold = await doc.embedFont(StandardFonts.HelveticaBold)

  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: CREAM })
  // double gold frame
  page.drawRectangle({ x: 24, y: 24, width: W - 48, height: H - 48, borderColor: GOLD, borderWidth: 1.4 })
  page.drawRectangle({ x: 33, y: 33, width: W - 66, height: H - 66, borderColor: GOLD_LIGHT, borderWidth: 0.7 })

  // left green panel
  const px = 50
  const py = 50
  const pw = 235
  const ph = H - 100
  page.drawRectangle({ x: px, y: py, width: pw, height: ph, color: GREEN })
  const pcx = px + pw / 2
  const bs = fitSize(serifBold, 'SanaBalance', 31, pw - 24)
  centered(page, 'SanaBalance', serifBold, bs, pcx, py + ph - 70, WHITE)
  centered(page, 'MASSAGEN', sansBold, 11, pcx, py + ph - 100, WHITE)
  centered(page, 'FÜR KÖRPER, GEIST & SEELE', sans, 7.5, pcx, py + ph - 120, GOLD_LIGHT)
  eucalyptus(page, pcx - 60, py + 215, pcx + 55, py + 330)
  // stacked stones
  page.drawEllipse({ x: pcx, y: py + 120, xScale: 36, yScale: 12, color: rgb(0.49, 0.4, 0.24) })
  page.drawEllipse({ x: pcx, y: py + 98, xScale: 52, yScale: 15, color: rgb(0.72, 0.58, 0.32) })
  page.drawEllipse({ x: pcx, y: py + 70, xScale: 74, yScale: 19, color: GOLD_LIGHT })

  // right side
  const rx0 = px + pw + 40
  const rx1 = W - 70
  const rcx = (rx0 + rx1) / 2
  centered(page, 'EINE AUSZEIT, DIE VON HERZEN KOMMT', sans, 9, rcx, H - 105, GOLD)
  centered(page, 'GESCHENKGUTSCHEIN', serif, 33, rcx, H - 155, GREEN)

  // value circle
  const cy = H - 262
  page.drawCircle({ x: rcx, y: cy, size: 68, color: rgb(0.995, 0.99, 0.97), borderColor: GOLD, borderWidth: 1.2 })
  centered(page, 'WERT', sansBold, 10, rcx, cy + 28, GOLD)
  const amount = Number.isInteger(d.amountChf) ? `${d.amountChf}.-` : d.amountChf.toFixed(2)
  const val = `CHF ${amount}`
  centered(page, val, serifBold, fitSize(serifBold, val, 26, 118), rcx, cy - 10, GREEN)

  centered(page, d.serviceName, sansBold, fitSize(sansBold, d.serviceName, 11, rx1 - rx0), rcx, cy - 92, GREEN)
  centered(page, 'Zeit für Ruhe. Zeit für neue Energie. Zeit für dich.', sans, 11, rcx, cy - 112, GREEN)

  // fields
  const colW = (rx1 - rx0 - 36) / 2
  const dateStr = `${String(d.issuedAt.getDate()).padStart(2, '0')}.${String(d.issuedAt.getMonth() + 1).padStart(2, '0')}.${d.issuedAt.getFullYear()}`
  field(page, 'FÜR', d.recipientName ?? '', rx0, 142, colW, sansBold, serif)
  field(page, 'VON', d.buyerName, rx0 + colW + 36, 142, colW, sansBold, serif)
  field(page, 'GUTSCHEIN-NR.', d.code, rx0, 92, colW, sansBold, serifBold)
  field(page, 'AUSGESTELLT AM', dateStr, rx0 + colW + 36, 92, colW, sansBold, serif)

  centered(page, 'Hello Massage - Goodbye Stress', sansBold, 10, rcx, 62, GREEN)
  centered(page, 'www.sanabalance.ch   ·   Telefon / WhatsApp 079 480 50 18   ·   Grabs SG', sans, 8, rcx, 49, GREEN)
  centered(page, 'Einlösbar für Massagebehandlungen bei SanaBalance Massagen. Keine Barauszahlung.', sans, 6.5, rcx, 40, GREEN_SOFT)

  return doc.save()
}
