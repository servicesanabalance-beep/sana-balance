import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { Phone, Mail, MapPin, CalendarCheck } from 'lucide-react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { ScrollToTop } from '@/components/scroll-to-top'
import { Reveal } from '@/components/reveal'
import { getPublicServices } from '@/lib/public-services'

// Prices come from the database; refresh the cached page hourly.
export const revalidate = 3600

const PAGE_URL = 'https://sanabalance.ch/massage-grabs'

export const metadata: Metadata = {
  title: { absolute: 'Massage in Grabs SG – SanaBalance | Termin online buchen' },
  description:
    'Massage in Grabs: klassische Massage, Sportmassage, Wellness & Dorn-Breuss bei Thomas Gröbler. Rossweidstrasse 4. Jetzt Termin online buchen.',
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: 'Massage in Grabs SG – SanaBalance',
    description:
      'Klassische Massage, Sportmassage, Wellness & Dorn-Breuss bei Thomas Gröbler in Grabs. Jetzt Termin online buchen.',
    url: PAGE_URL,
    images: [{ url: '/sanabalance-massage.jpeg', alt: 'Massageraum SanaBalance in Grabs' }],
    locale: 'de_CH',
    type: 'article',
  },
}

const massagen = [
  {
    title: 'Klassische Massage',
    text: 'Die klassische Massage ist der Allrounder unter den Massagen. Mit gezielten Griffen werden Muskeln gelockert, die Durchblutung angeregt und Verspannungen gelöst, besonders im Rücken, Nacken und in den Schultern. Ideal für alle, die viel sitzen, körperlich arbeiten oder einfach regelmässig etwas für sich tun möchten.',
  },
  {
    title: 'Wellnessmassage',
    text: 'Bei der Wellnessmassage steht die Entspannung im Vordergrund. Ruhige, fliessende Bewegungen und warmes Öl helfen, abzuschalten und Stress abzubauen. Eine schöne Möglichkeit, sich selbst eine Pause zu gönnen, oder als Geschenk für jemanden, der sie verdient hat.',
  },
  {
    title: 'Sportmassage',
    text: 'Ob Läuferin, Skitourengänger, Velofahrer oder Fussballer: Wer im Werdenberg Sport treibt, kennt müde und harte Muskeln. Die Sportmassage unterstützt die Regeneration nach dem Training oder Wettkampf und kann helfen, die Beweglichkeit zu erhalten. Sie eignet sich auch zur Vorbereitung auf eine intensive Saison.',
  },
  {
    title: 'Dorn & Breuss Methode',
    text: 'Die Dorn-Methode und die Breuss-Massage sind sanfte Behandlungen rund um Wirbelsäule und Gelenke. Viele Menschen mit Rücken- oder Nackenbeschwerden empfinden sie als wohltuend und entlastend. Bei akuten oder unklaren Schmerzen empfehlen wir, vorher ärztlich abklären zu lassen, ob die Behandlung für Sie geeignet ist.',
  },
]

const empfehlungen = [
  ['Verspannter Nacken und Rücken vom Sitzen', 'Klassische Massage'],
  ['Stress, Müdigkeit, Wunsch nach Ruhe', 'Wellnessmassage'],
  ['Regeneration nach Training oder Wettkampf', 'Sportmassage'],
  ['Rücken- oder Nackenbeschwerden', 'Dorn & Breuss Methode'],
  ['Körperformung, Hautbild', 'Maderotherapie'],
  ['Keine Zeit für den Weg in die Praxis', 'Mobile Massage'],
]

const ablauf = [
  {
    title: 'Kurzes Gespräch',
    text: 'Wir besprechen, wo es zwickt, was Sie sich wünschen und ob es etwas zu beachten gibt.',
  },
  {
    title: 'Die Behandlung',
    text: 'In einem ruhigen, warmen Raum, mit dem Druck, der sich für Sie gut anfühlt. Sie können jederzeit sagen, wenn etwas zu fest oder zu sanft ist.',
  },
  {
    title: 'Nachher',
    text: 'Ein Glas Wasser, ein paar Minuten zum Ankommen und auf Wunsch Tipps für den Alltag.',
  },
]

const faqs = [
  {
    q: 'Wo genau befindet sich die Praxis?',
    a: 'SanaBalance liegt an der Rossweidstrasse 4, 9472 Grabs (SG). Aus Buchs, Gams oder Sevelen sind Sie in wenigen Minuten da.',
  },
  {
    q: 'Muss ich einen Termin vereinbaren?',
    a: 'Ja, Massagen finden nach Vereinbarung statt. Am einfachsten buchen Sie online, Sie können aber auch anrufen oder eine E-Mail schreiben.',
  },
  {
    q: 'Was soll ich mitbringen?',
    a: 'Nichts Besonderes. Bequeme Kleidung reicht, Tücher und Öl sind vorhanden.',
  },
  {
    q: 'Kann ich eine Massage verschenken?',
    a: 'Ja. In der Online-Buchung können Sie einen Gutschein auswählen und direkt bezahlen. Sie erhalten den Gutschein als PDF per E-Mail, der Termin wird danach individuell vereinbart.',
  },
  {
    q: 'Kommen Sie auch nach Hause?',
    a: 'Ja, mit der mobilen Massage kommen wir in Grabs und in der Region Werdenberg zu Ihnen.',
  },
]

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Massage in Grabs – Ihre Auszeit im Werdenberg',
    url: PAGE_URL,
    image: 'https://sanabalance.ch/sanabalance-massage.jpeg',
    inLanguage: 'de-CH',
    author: { '@type': 'Person', name: 'Thomas Gröbler' },
    publisher: { '@id': 'https://sanabalance.ch' },
    about: { '@id': 'https://sanabalance.ch' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  },
]

const linkClass =
  'text-sana-brown-dark font-semibold underline decoration-sana-gold underline-offset-4 hover:text-sana-brown transition-colors'

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-8">
      <h2 className="heading-section mb-4">{children}</h2>
      <div className="w-16 h-1 bg-sana-gold rounded-full" />
    </div>
  )
}

export default async function MassageGrabs() {
  const services = await getPublicServices()
  const preise = services
    .filter((s) => !s.name_de.toLowerCase().includes('gutschein') && !s.name_de.toLowerCase().includes('madero'))
    .sort((a, b) => a.name_de.trim().localeCompare(b.name_de.trim(), 'de') || a.duration_minutes - b.duration_minutes)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main className="pt-20">
        {/* Intro */}
        <section className="bg-sana-cream py-14 md:py-20">
          <div className="container-sana">
            <div className="max-w-3xl mx-auto text-center">
              <div className="flex items-center justify-center gap-3 animate-fade-up">
                <div className="h-px w-8 bg-sana-brown" />
                <span className="text-sm font-semibold tracking-[0.2em] text-sana-brown uppercase">
                  Massage Grabs SG
                </span>
                <div className="h-px w-8 bg-sana-brown" />
              </div>

              <h1 className="text-4xl lg:text-5xl font-serif font-bold text-sana-brown-dark leading-tight mt-6 animate-fade-up [animation-delay:120ms]">
                Massage in Grabs – <em className="italic">Ihre Auszeit im Werdenberg</em>
              </h1>

              <p className="text-body mt-6 animate-fade-up [animation-delay:240ms]">
                Verspannter Nacken nach einem langen Bürotag, schwere Beine nach dem
                Training oder einfach der Wunsch nach einer Stunde Ruhe: Wer in Grabs
                oder Umgebung eine gute Massage sucht, muss nicht weit fahren. Bei
                SanaBalance an der Rossweidstrasse 4 in Grabs massiert Thomas
                Gröbler, diplomierter klassischer Masseur und Wellness-Masseur, mit
                Zeit, Ruhe und einem Blick für das, was Ihr Körper gerade braucht.
              </p>
              <p className="text-body mt-4 animate-fade-up [animation-delay:300ms]">
                In diesem Beitrag erfahren Sie, welche Massagen es bei uns in Grabs
                gibt, für wen sie sich eignen und wie Sie unkompliziert einen Termin
                buchen.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mt-8 justify-center animate-fade-up [animation-delay:360ms]">
                <Link
                  href="/booking"
                  className="inline-flex items-center justify-center gap-3 bg-sana-brown-dark hover:bg-sana-brown text-white px-8 py-4 rounded-full transition-all duration-300 shadow-lg hover:shadow-xl font-semibold"
                >
                  <CalendarCheck className="w-5 h-5" />
                  Termin online buchen
                </Link>
                <a
                  href="tel:+41794895018"
                  className="inline-flex items-center justify-center gap-3 border-2 border-sana-brown-dark text-sana-brown-dark hover:bg-sana-brown-dark hover:text-white px-8 py-4 rounded-full transition-all duration-300 font-semibold"
                >
                  <Phone className="w-5 h-5" />
                  079 489 50 18
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Warum Grabs */}
        <section className="section-sana bg-sana-white">
          <div className="container-sana">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <Reveal>
                <SectionHeading>Warum eine Massage in Grabs?</SectionHeading>
                <p className="text-body">
                  Grabs liegt mitten im Werdenberg, zwischen Alpstein und Rhein, nur
                  wenige Minuten von Buchs, Gams, Sevelen und Liechtenstein entfernt.
                  Viele unserer Kundinnen und Kunden kommen direkt aus dem Dorf,
                  andere verbinden den Termin mit dem Arbeitsweg durchs Rheintal. Der
                  Vorteil einer Praxis vor Ort: kurze Wege, persönliche Betreuung und
                  keine Hektik wie in einem grossen Wellnesscenter.
                </p>
              </Reveal>
              <Reveal delay={120}>
                <div className="relative aspect-[4/3] w-full rounded-sana overflow-hidden shadow-sana-lg">
                  <Image
                    src="/sanabalance-massage.jpeg"
                    alt="Massageraum SanaBalance in Grabs"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Massagen */}
        <section className="section-sana bg-sana-cream">
          <div className="container-sana">
            <Reveal>
              <SectionHeading>Unsere Massagen im Überblick</SectionHeading>
            </Reveal>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {massagen.map((m, i) => (
                <Reveal key={m.title} delay={(i % 2) * 120}>
                  <article className="p-8 rounded-sana bg-sana-white shadow-sana h-full">
                    <h3 className="text-xl font-serif font-semibold text-sana-brown-dark mb-3">
                      {m.title}
                    </h3>
                    <p className="text-sana-brown leading-relaxed">{m.text}</p>
                  </article>
                </Reveal>
              ))}
              <Reveal>
                <article className="p-8 rounded-sana bg-sana-white shadow-sana h-full">
                  <h3 className="text-xl font-serif font-semibold text-sana-brown-dark mb-3">
                    Maderotherapie
                  </h3>
                  <p className="text-sana-brown leading-relaxed">
                    Neu bei SanaBalance: die Maderotherapie, eine Körperbehandlung mit
                    speziellen Holzinstrumenten. Sie wird zur Körperformung und für ein
                    strafferes Hautgefühl eingesetzt. Angeboten werden 50 Minuten für
                    CHF 90 und 75 Minuten für CHF 130. Mehr dazu auf unserer{' '}
                    <Link href="/maderotherapie" className={linkClass}>
                      Seite zur Maderotherapie
                    </Link>
                    .
                  </p>
                </article>
              </Reveal>
              <Reveal delay={120}>
                <article className="p-8 rounded-sana bg-sana-white shadow-sana h-full">
                  <h3 className="text-xl font-serif font-semibold text-sana-brown-dark mb-3">
                    Mobile Massage – wir kommen zu Ihnen
                  </h3>
                  <p className="text-sana-brown leading-relaxed">
                    Sie möchten lieber zu Hause entspannen? Mit der mobilen Massage
                    kommt Thomas Gröbler mit Liege und allem Nötigen zu Ihnen, in Grabs
                    und in der Region Werdenberg. Praktisch für alle, die wenig Zeit
                    haben oder nach der Massage direkt liegen bleiben möchten.
                  </p>
                </article>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Welche Massage passt */}
        <section className="section-sana bg-sana-white">
          <div className="container-sana max-w-4xl">
            <Reveal>
              <SectionHeading>Welche Massage passt zu mir?</SectionHeading>
              <div className="overflow-hidden rounded-sana shadow-sana">
                <table className="w-full text-left">
                  <thead className="bg-sana-brown-dark text-white">
                    <tr>
                      <th scope="col" className="px-5 py-4 font-semibold">Ihr Anliegen</th>
                      <th scope="col" className="px-5 py-4 font-semibold">Unsere Empfehlung</th>
                    </tr>
                  </thead>
                  <tbody>
                    {empfehlungen.map(([anliegen, empfehlung], i) => (
                      <tr key={anliegen} className={i % 2 === 0 ? 'bg-sana-cream' : 'bg-sana-white'}>
                        <td className="px-5 py-4 text-sana-brown">{anliegen}</td>
                        <td className="px-5 py-4 font-semibold text-sana-brown-dark">{empfehlung}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-body mt-6">
                Nicht sicher? Kein Problem. Rufen Sie einfach an oder schreiben Sie
                uns, wir beraten Sie gerne vor dem ersten Termin.
              </p>
            </Reveal>
          </div>
        </section>

        {/* Ablauf */}
        <section className="section-sana bg-sana-cream">
          <div className="container-sana">
            <Reveal>
              <SectionHeading>So läuft Ihre erste Massage bei SanaBalance ab</SectionHeading>
            </Reveal>
            <ol className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {ablauf.map((step, i) => (
                <Reveal key={step.title} delay={i * 120}>
                  <li className="p-8 rounded-sana bg-sana-white shadow-sana h-full list-none">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-sana-gold/20 text-sana-brown-dark font-serif font-bold text-xl mb-4">
                      {i + 1}
                    </div>
                    <h3 className="text-xl font-serif font-semibold text-sana-brown-dark mb-2">
                      {step.title}
                    </h3>
                    <p className="text-sana-brown leading-relaxed">{step.text}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* Preise + Firmen */}
        <section className="section-sana bg-sana-white">
          <div className="container-sana">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <Reveal>
                <SectionHeading>Preise und Treuekarte</SectionHeading>
                {preise.length > 0 && (
                  <ul className="mb-6 divide-y divide-sana-gold/30 rounded-sana bg-sana-cream px-6">
                    {preise.map((p) => (
                      <li key={p.id} className="flex justify-between gap-4 py-3">
                        <span className="text-sana-brown">
                          {p.name_de.trim()}, {p.duration_minutes} Min.
                        </span>
                        <span className="font-semibold text-sana-brown-dark whitespace-nowrap">
                          CHF {p.price_eur}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="text-body">
                  Alle freien Termine sehen Sie direkt in der{' '}
                  <Link href="/booking" className={linkClass}>
                    Online-Buchung
                  </Link>
                  .
                </p>
                <p className="text-body mt-4">
                  Mit unserer Treuekarte ist jede 10. Massage gratis. Bezahlen können
                  Sie bequem mit TWINT, Karte, Apple Pay, Google Pay oder vor Ort.
                </p>
              </Reveal>
              <Reveal delay={120}>
                <SectionHeading>Massage für Firmen im Werdenberg</SectionHeading>
                <p className="text-body">
                  Gesunde Mitarbeitende sind motivierte Mitarbeitende. SanaBalance
                  bietet Massagen auch für Unternehmen an, zum Beispiel direkt im Büro.
                  Mehr dazu unter{' '}
                  <Link href="/unternehmen" className={linkClass}>
                    Massage für Unternehmen
                  </Link>
                  .
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="section-sana bg-sana-cream">
          <div className="container-sana max-w-3xl">
            <Reveal>
              <SectionHeading>Häufige Fragen zur Massage in Grabs</SectionHeading>
            </Reveal>
            <div className="space-y-4">
              {faqs.map((f) => (
                <Reveal key={f.q}>
                  <details className="group p-6 rounded-sana bg-sana-white shadow-sana">
                    <summary className="cursor-pointer list-none flex justify-between items-center gap-4 text-lg font-serif font-semibold text-sana-brown-dark">
                      <h3>{f.q}</h3>
                      <span aria-hidden="true" className="text-sana-brown-dark text-2xl transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="text-sana-brown leading-relaxed mt-3">{f.a}</p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="section-sana bg-sana-brown-dark">
          <div className="container-sana text-center">
            <Reveal>
              <h2 className="text-3xl md:text-4xl font-serif text-white mb-4">
                Jetzt Termin für Ihre Massage in Grabs buchen
              </h2>
              <p className="text-white/80 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
                Gönnen Sie sich eine Auszeit, Ihr Rücken wird es Ihnen danken.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/booking"
                  className="inline-flex items-center justify-center gap-3 bg-sana-gold hover:bg-[#B8976B] text-sana-black px-8 py-4 rounded-full transition-all duration-300 shadow-lg hover:shadow-xl font-semibold"
                >
                  <CalendarCheck className="w-5 h-5" />
                  Termin buchen
                </Link>
                <a
                  href="tel:+41794895018"
                  className="inline-flex items-center justify-center gap-3 border-2 border-white/60 text-white hover:bg-white hover:text-sana-brown-dark px-8 py-4 rounded-full transition-all duration-300 font-semibold"
                >
                  <Phone className="w-5 h-5" />
                  079 489 50 18
                </a>
                <a
                  href="mailto:kontakt@sanabalance.ch"
                  className="inline-flex items-center justify-center gap-3 border-2 border-white/60 text-white hover:bg-white hover:text-sana-brown-dark px-8 py-4 rounded-full transition-all duration-300 font-semibold"
                >
                  <Mail className="w-5 h-5" />
                  kontakt@sanabalance.ch
                </a>
              </div>
              <p className="text-white/80 mt-10 inline-flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                SanaBalance, Rossweidstrasse 4, 9472 Grabs
              </p>
              <p className="text-white font-serif italic text-xl mt-4">
                Wir freuen uns auf Sie!
              </p>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
      <ScrollToTop />
    </>
  )
}
