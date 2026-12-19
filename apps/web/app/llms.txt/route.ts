import { getPublicServices } from '@/lib/public-services'

// Prices come from the database; refresh hourly.
export const revalidate = 3600

const BASE = 'https://sanabalance.ch'

export async function GET() {
  const services = await getPublicServices()
  const priceLines = services
    .filter((s) => !s.name_de.toLowerCase().includes('gutschein'))
    .sort((a, b) => a.name_de.trim().localeCompare(b.name_de.trim(), 'de') || a.duration_minutes - b.duration_minutes)
    .map((s) => `- ${s.name_de.trim()}: ${s.duration_minutes} Min., CHF ${s.price_eur}`)

  const body = `# SanaBalance Massagen Grabs

> Massagepraxis von Thomas Gröbler (diplomierter klassischer Masseur und Wellness-Masseur) an der Rossweidstrasse 4, 9472 Grabs SG, Schweiz (Region Werdenberg, nahe Buchs, Gams, Sevelen und Liechtenstein). Termine nach Vereinbarung, online buchbar.

## Kontakt
- Adresse: Rossweidstrasse 4, 9472 Grabs SG
- Telefon: +41 79 489 50 18
- E-Mail: kontakt@sanabalance.ch
- Online-Buchung: ${BASE}/booking

## Angebot
- Klassische Massage, Wellnessmassage, Sportmassage, Dorn & Breuss Methode
- Maderotherapie (Körperbehandlung mit Holzinstrumenten)
- Mobile Massage: Hausbesuche in Grabs und der Region Werdenberg
- Massage für Unternehmen (betriebliche Gesundheitsförderung, direkt im Büro)
- Massagen im Hotel Postresidenz am See in Arosa
- Gutscheine: online kaufen, Versand als PDF per E-Mail
- Treuekarte: jede 10. Massage gratis
- Bezahlung: TWINT, Karte, Apple Pay, Google Pay oder vor Ort
${priceLines.length ? `\n## Preise (aktuell)\n${priceLines.join('\n')}\n` : ''}
## Seiten
- [Startseite](${BASE}/): Überblick über alle Massagen
- [Massage in Grabs](${BASE}/massage-grabs): Massagen, Ablauf und häufige Fragen
- [Maderotherapie](${BASE}/maderotherapie)
- [Massage für Unternehmen](${BASE}/unternehmen)
- [Hotel Arosa](${BASE}/arosa)
- [Termin buchen](${BASE}/booking)
`

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
