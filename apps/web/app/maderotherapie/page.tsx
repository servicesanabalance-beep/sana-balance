import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { ScrollToTop } from '@/components/scroll-to-top'
import { BottomNav } from '@/components/bottom-nav'
import { Reveal } from '@/components/reveal'
import { ZoomImage } from '@/components/zoom-image'
import { MaderoPrices } from '@/components/madero-prices'
import { Button } from '@sana-balance/ui'
import { WoodTools } from '@/components/madero-illustrations'
import { Leaf, Hand, Sparkles, Droplets } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Maderotherapie in Grabs – SanaBalance',
  description:
    'Maderotherapie (Körper) in Grabs: Behandlung mit Holzinstrumenten und hochwertigen Ölen. Zertifiziert bei der Madero Academy. Jetzt online Termin buchen.',
  alternates: { canonical: 'https://sanabalance.ch/maderotherapie' },
}

const faq = [
  {
    q: 'Für wen ist die Maderotherapie geeignet?',
    a: 'Für alle, die sich eine intensive, aktivierende Körperbehandlung gönnen möchten. Ob die Behandlung für Sie passt, klären wir vorab in einem kurzen Gespräch.',
  },
  {
    q: 'Gibt es Gründe, die gegen eine Behandlung sprechen?',
    a: 'Ja, zum Beispiel bestimmte Erkrankungen, Schwangerschaft oder Hautverletzungen im Behandlungsbereich. Bitte sprechen Sie mich vor dem Termin an – im Zweifel fragen Sie zuerst Ihren Arzt.',
  },
  {
    q: 'Was sollte ich nach der Behandlung beachten?',
    a: 'Trinken Sie reichlich Wasser (mindestens 2,5 Liter), bewegen Sie sich leicht und essen Sie am besten leicht.',
  },
  {
    q: 'Gibt es ein Abo?',
    a: 'Ja, ein 10er-Abo ist möglich. Es ist ausschliesslich in der Praxis erhältlich – sprechen Sie mich gerne direkt an.',
  },
  {
    q: 'Wird auch Gesicht oder Füsse angeboten?',
    a: 'Aktuell biete ich die Maderotherapie für den Körper an.',
  },
]

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Maderotherapie Körper',
    provider: { '@type': 'LocalBusiness', '@id': 'https://sanabalance.ch', name: 'SanaBalance Massagen' },
    areaServed: { '@type': 'City', name: 'Grabs' },
    url: 'https://sanabalance.ch/maderotherapie',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  },
]

export default function MaderotherapiePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />
      <main className="pt-20">
        {/* Hero */}
        <section className="relative min-h-[60vh] flex items-end overflow-hidden">
          <Image
            src="/maderotherapie/behandlung-werkzeuge.jpg"
            alt="Holzinstrumente und Öle für die Maderotherapie"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/40 to-black/10" />
          <div className="container-sana relative z-10 pb-12 md:pb-16 pt-32">
            <p className="text-sm md:text-base uppercase tracking-[0.25em] text-sana-gold font-semibold mb-4">Neu bei SanaBalance</p>
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-white max-w-3xl">Maderotherapie</h1>
            <p className="text-white/90 text-lg md:text-xl mt-4 max-w-2xl">
              Körperbehandlung mit Holzinstrumenten und hochwertigen Ölen.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Button asChild size="lg">
                <Link href="/booking">Termin buchen</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Was ist Maderotherapie */}
        <section className="section-sana bg-white">
          <div className="container-sana max-w-5xl grid lg:grid-cols-2 gap-10 items-center">
            <Reveal>
              <h2 className="heading-section mb-4">Was ist Maderotherapie?</h2>
              <div className="w-16 h-1 bg-sana-gold rounded-full mb-6" />
              <p className="text-sana-brown text-lg leading-relaxed mb-4">
                Bei der Maderotherapie arbeite ich mit speziell geformten Holzinstrumenten – Rollen, Walzen und Stäben – und
                hochwertigen Massageölen. Mit kräftigen, rhythmischen Bewegungen werden Muskulatur und Gewebe angeregt.
              </p>
              <p className="text-sana-brown text-lg leading-relaxed mb-4">
                Viele Menschen empfinden die Behandlung als sehr wohltuend: ein Gefühl von Leichtigkeit, Entspannung und
                Frische, ein straffes Hautgefühl und einen angeregten Kreislauf.
              </p>
              <p className="text-sana-brown text-lg leading-relaxed">
                Ich bin für die Maderotherapie Körper bei der Madero Academy zertifiziert.
              </p>
            </Reveal>
            <Reveal delay={120}>
              <ZoomImage
                src="/maderotherapie/behandlung-raum.jpg"
                alt="Behandlungsraum mit Madero-Holzinstrumenten, Ölen und Zertifikat"
                width={1200}
                height={1600}
                sizes="(min-width: 1024px) 480px, 100vw"
                className="w-full h-auto max-h-[560px] object-cover rounded-2xl border-2 border-sana-beige shadow-xl"
              />
            </Reveal>
          </div>
        </section>

        {/* Herkunft */}
        <section className="section-sana bg-sana-cream overflow-x-clip">
          <div className="container-sana max-w-5xl grid md:grid-cols-2 gap-10 items-center">
            <Reveal from="left">
              <div className="relative rounded-3xl border-2 border-sana-beige bg-white p-6 shadow-md text-sana-brown">
                <ZoomImage
                  src="/maderotherapie/kolumbien-karte.jpg"
                  alt="Karte von Kolumbien, dem Ursprungsland der Maderotherapie"
                  width={1400}
                  height={1146}
                  sizes="(min-width: 768px) 480px, 100vw"
                  className="w-full h-auto"
                />
                <WoodTools className="w-40 h-auto mx-auto mt-2 opacity-80" />
              </div>
            </Reveal>
            <Reveal from="right" delay={120}>
              <h2 className="heading-section mb-4">Ursprung in Kolumbien</h2>
              <div className="w-16 h-1 bg-sana-gold rounded-full mb-6" />
              <p className="text-sana-brown text-lg leading-relaxed mb-6">
                Die traditionelle Maderotherapie stammt aus Kolumbien. Dort verbindet man seit jeher speziell geformte
                Holzelemente mit manuellen Massagetechniken. Der Name leitet sich vom spanischen «madera» ab – Holz.
              </p>
              <ul className="space-y-3 text-sana-brown text-lg">
                <li className="flex gap-3"><Leaf className="w-6 h-6 text-sana-gold shrink-0 mt-0.5" aria-hidden="true" /> Natürliche Holzinstrumente in unterschiedlichen Formen für verschiedene Körperbereiche</li>
                <li className="flex gap-3"><Hand className="w-6 h-6 text-sana-gold shrink-0 mt-0.5" aria-hidden="true" /> Kombination aus manuellen Massagegriffen und Holzelementen</li>
                <li className="flex gap-3"><Droplets className="w-6 h-6 text-sana-gold shrink-0 mt-0.5" aria-hidden="true" /> Hochwertige Öle für optimales Gleiten</li>
              </ul>
            </Reveal>
          </div>
        </section>

        {/* Wirkung */}
        <section className="section-sana bg-white overflow-x-clip">
          <div className="container-sana max-w-5xl grid md:grid-cols-[1fr_auto] gap-10 items-center">
            <Reveal>
              <h2 className="heading-section mb-4">Was Kundinnen und Kunden schätzen</h2>
              <div className="w-16 h-1 bg-sana-gold rounded-full mb-6" />
              <ul className="space-y-3 text-sana-brown text-lg leading-relaxed">
                <li className="flex gap-3"><Sparkles className="w-5 h-5 text-sana-gold shrink-0 mt-1.5" aria-hidden="true" /> Ein angenehm straffes, glattes Hautgefühl</li>
                <li className="flex gap-3"><Sparkles className="w-5 h-5 text-sana-gold shrink-0 mt-1.5" aria-hidden="true" /> Leichtigkeit in müden, schweren Beinen</li>
                <li className="flex gap-3"><Sparkles className="w-5 h-5 text-sana-gold shrink-0 mt-1.5" aria-hidden="true" /> Gelockerte Muskulatur und tiefe Entspannung</li>
                <li className="flex gap-3"><Sparkles className="w-5 h-5 text-sana-gold shrink-0 mt-1.5" aria-hidden="true" /> Ein gestärktes Körpergefühl und mehr Wohlbefinden</li>
              </ul>
              <p className="text-sm text-sana-brown mt-6">Das Empfinden ist individuell; Ergebnisse können nicht garantiert werden.</p>
            </Reveal>
            <Reveal from="right" delay={120}>
              <div className="mx-auto w-48 md:w-64">
                <ZoomImage
                  src="/maderotherapie/koerper-silhouette.jpg"
                  alt="Körpersilhouette mit Bewegungsrichtungen der Behandlung"
                  width={933}
                  height={1400}
                  sizes="(min-width: 768px) 256px, 192px"
                  className="w-full h-auto"
                />
              </div>
            </Reveal>
          </div>
        </section>

        {/* Ablauf */}
        <section className="section-sana bg-sana-cream">
          <div className="container-sana max-w-3xl">
            <Reveal>
              <h2 className="heading-section mb-4 text-center">Ablauf &amp; Empfehlung</h2>
              <div className="w-16 h-1 bg-sana-gold rounded-full mx-auto mb-8" />
              <ul className="space-y-4 text-sana-brown text-lg leading-relaxed">
                <li>
                  <strong className="text-sana-brown-dark">Vorgespräch:</strong> Vor der Behandlung besprechen wir Ihre
                  Wünsche und klären, ob es Gründe gibt, die gegen die Anwendung sprechen.
                </li>
                <li>
                  <strong className="text-sana-brown-dark">Behandlung:</strong> 50 Minuten für Bauch, Beine &amp; Po oder 75
                  Minuten für den ganzen Körper.
                </li>
                <li>
                  <strong className="text-sana-brown-dark">Danach:</strong> Trinken Sie viel (mindestens 2,5 Liter), bewegen
                  Sie sich leicht und essen Sie leicht.
                </li>
              </ul>
              <p className="text-sm text-sana-brown mt-6">
                Die Maderotherapie ist eine Wohlfühlbehandlung und ersetzt keine ärztliche Behandlung.
              </p>
            </Reveal>
          </div>
        </section>

        {/* Preise */}
        <section className="section-sana bg-white">
          <div className="container-sana max-w-2xl">
            <Reveal>
              <h2 className="heading-section mb-4 text-center">Preise</h2>
              <div className="w-16 h-1 bg-sana-gold rounded-full mx-auto mb-8" />
              <MaderoPrices />
              <p className="text-sana-brown mt-4 text-center">
                10er-Abo möglich – nur in der Praxis erhältlich.
              </p>
            </Reveal>
          </div>
        </section>

        {/* Zertifikat */}
        <section className="section-sana bg-sana-cream">
          <div className="container-sana max-w-3xl text-center">
            <Reveal>
              <h2 className="heading-section mb-4">Zertifikat</h2>
              <div className="w-16 h-1 bg-sana-gold rounded-full mx-auto mb-8" />
              <ZoomImage
                src="/maderotherapie/zertifikat-maderotherapie.jpg"
                alt="Zertifikat Maderotherapie Körper, Madero Academy"
                width={1800}
                height={1275}
                sizes="(min-width: 768px) 768px, 100vw"
                className="w-full h-auto rounded-xl border-2 border-sana-beige shadow-xl"
              />
              <p className="text-sm text-sana-brown mt-3">Zum Vergrössern anklicken.</p>
            </Reveal>
          </div>
        </section>

        {/* FAQ */}
        <section className="section-sana bg-white">
          <div className="container-sana max-w-3xl">
            <Reveal>
              <h2 className="heading-section mb-8 text-center">Häufige Fragen</h2>
              <div className="space-y-3">
                {faq.map((f) => (
                  <details key={f.q} className="group rounded-2xl border-2 border-sana-beige bg-sana-cream/50 p-5">
                    <summary className="cursor-pointer font-serif font-semibold text-sana-brown-dark list-none flex justify-between gap-4">
                      {f.q}
                      <span className="text-sana-gold group-open:rotate-45 transition-transform">+</span>
                    </summary>
                    <p className="text-sana-brown mt-3 leading-relaxed">{f.a}</p>
                  </details>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* CTA */}
        <section className="section-sana bg-sana-cream">
          <div className="container-sana text-center max-w-2xl">
            <Reveal>
              <h2 className="heading-section mb-4">Bereit für eine Auszeit?</h2>
              <p className="text-sana-brown text-lg mb-8">Buchen Sie Ihre Maderotherapie direkt online.</p>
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
