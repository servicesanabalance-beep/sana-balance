import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { ScrollToTop } from '@/components/scroll-to-top'
import { BottomNav } from '@/components/bottom-nav'
import { Reveal } from '@/components/reveal'
import { ArosaGallery, type GalleryImage } from '@/components/arosa-gallery'
import { Button } from '@sana-balance/ui'
import { ExternalLink } from 'lucide-react'

const HOTEL_URL = 'https://postresidenzamsee.ch'

export const metadata: Metadata = {
  title: 'Massagen in Arosa – Hotel Postresidenz am See',
  description:
    'Ab Dezember 2026 bietet SanaBalance Massagen in Zusammenarbeit mit dem Hotel Postresidenz am See in Arosa an. Persönliche Auszeit für Hotelgäste.',
  alternates: {
    canonical: 'https://sanabalance.ch/arosa',
  },
}

const images: GalleryImage[] = [
  {
    src: '/arosa/postresidenz-aussen-abend.jpg',
    alt: 'Hotel Postresidenz am See in Arosa am Abend',
    width: 1355,
    height: 898,
  },
  {
    src: '/arosa/postresidenz-pool.jpg',
    alt: 'Pool im Wellnessbereich des Hotels Postresidenz am See',
    width: 1024,
    height: 679,
  },
  {
    src: '/arosa/postresidenz-fassade-nacht.jpg',
    alt: 'Beleuchtete Fassade des Hotels Postresidenz am See im Schnee',
    width: 2000,
    height: 1803,
  },
  {
    src: '/arosa/postresidenz-wellness.jpg',
    alt: 'Ruhebereich mit Sauna und Pool im Hotel Postresidenz am See',
    width: 2000,
    height: 1334,
  },
  {
    src: '/arosa/postresidenz-eingang.jpg',
    alt: 'Eingang des Hotels Postresidenz am See',
    width: 1500,
    height: 1000,
  },
]

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Massagen im Hotel Postresidenz am See, Arosa',
  provider: {
    '@type': 'LocalBusiness',
    '@id': 'https://sanabalance.ch',
    name: 'SanaBalance Massagen',
  },
  areaServed: { '@type': 'City', name: 'Arosa' },
  location: {
    '@type': 'Hotel',
    name: 'Suitenhotel Postresidenz am See',
    url: 'https://postresidenzamsee.ch',
    address: { '@type': 'PostalAddress', addressLocality: 'Arosa', addressCountry: 'CH' },
  },
  url: 'https://sanabalance.ch/arosa',
}

export default function ArosaPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main className="pt-20">
        {/* Hero */}
        <section className="relative min-h-[60vh] flex items-end overflow-hidden">
          <Image
            src="/arosa/postresidenz-aussen-abend.jpg"
            alt="Hotel Postresidenz am See in Arosa am Abend"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/10" />
          <div className="container-sana relative z-10 pb-12 md:pb-16 pt-32">
            <p className="text-sm md:text-base uppercase tracking-[0.25em] text-sana-gold font-semibold mb-4">
              Neu ab Dezember 2026
            </p>
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-white max-w-3xl">
              SanaBalance Massagen neu auch in Arosa
            </h1>
          </div>
        </section>

        {/* Text */}
        <section className="section-sana bg-white">
          <div className="container-sana max-w-3xl">
            <Reveal>
              <p className="text-sana-brown text-lg md:text-xl leading-relaxed mb-6">
                Ab Dezember 2026 biete ich als freischaffender Masseur Massagen in
                Zusammenarbeit mit dem{' '}
                <a
                  href={HOTEL_URL}
                  target="_blank"
                  rel="noopener"
                  className="font-semibold text-sana-brown-dark underline decoration-sana-gold underline-offset-4 hover:text-sana-gold transition-colors"
                >
                  Hotel Postresidenz am See
                </a>{' '}
                in Arosa an. In
                entspannter Atmosphäre können sich Hotelgäste eine persönliche
                Auszeit gönnen – ob nach einem aktiven Tag in den Bergen oder einfach
                zum Wohlfühlen.
              </p>
              <p className="text-sana-brown text-lg md:text-xl leading-relaxed mb-6">
                Ich freue mich darauf, die Gäste des Hotels Postresidenz mit dem
                Massageangebot von SanaBalance begrüssen zu dürfen.
              </p>
              <div className="rounded-2xl border-2 border-sana-beige bg-sana-cream/60 p-5 md:p-6">
                <p className="font-serif font-semibold text-sana-brown-dark mb-1">
                  Buchung &amp; Verfügbarkeit
                </p>
                <p className="text-sana-brown leading-relaxed">
                  Die Buchung und Verfügbarkeit der Massagen erfolgen nach Absprache
                  und bei Anmeldung im Hotel.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Gallery */}
        <section className="section-sana bg-sana-cream">
          <div className="container-sana max-w-6xl">
            <Reveal>
              <div className="text-center mb-10">
                <h2 className="heading-section mb-4">Hotel Postresidenz am See</h2>
                <div className="w-16 h-1 bg-sana-gold rounded-full mx-auto" />
              </div>
            </Reveal>
            <ArosaGallery images={images} />

            <Reveal>
              <div className="mt-12 rounded-3xl border-2 border-sana-beige bg-white p-6 md:p-10 text-center shadow-md">
                <h3 className="font-serif text-2xl md:text-3xl text-sana-brown-dark mb-3">
                  Zimmer, Angebote &amp; Verfügbarkeit
                </h3>
                <p className="text-sana-brown text-lg leading-relaxed max-w-2xl mx-auto mb-6">
                  Informieren Sie sich auf der Website des Suitenhotels Postresidenz am
                  See über Zimmer, aktuelle Angebote und die Verfügbarkeit – und
                  planen Sie Ihren Aufenthalt in Arosa.
                </p>
                <Button asChild size="lg">
                  <a href={HOTEL_URL} target="_blank" rel="noopener">
                    Zum Hotel Postresidenz am See
                    <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
                  </a>
                </Button>
              </div>
            </Reveal>
          </div>
        </section>

        {/* CTA */}
        <section className="section-sana bg-white">
          <div className="container-sana text-center max-w-2xl">
            <Reveal>
              <h2 className="heading-section mb-4">Interesse an einer Massage?</h2>
              <p className="text-sana-brown text-lg mb-8">
                Melden Sie sich bei mir – oder buchen Sie direkt einen Termin.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button asChild size="lg">
                  <Link href="/booking">Termin buchen</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/#contact">Kontakt</Link>
                </Button>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <div className="pb-16 lg:pb-0">
        <Footer />
      </div>
      <BottomNav />
      <ScrollToTop />
    </>
  )
}
