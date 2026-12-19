import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { absolute: 'Termin online buchen – SanaBalance Massagen Grabs' },
  description:
    'Massage in Grabs online buchen: klassische Massage, Wellness, Sportmassage, Dorn-Breuss, Maderotherapie oder Gutschein. Freie Termine wählen und bequem mit TWINT oder Karte bezahlen.',
  alternates: {
    canonical: 'https://sanabalance.ch/booking',
  },
}

export default function BookingLayout({ children }: { children: React.ReactNode }) {
  return children
}
