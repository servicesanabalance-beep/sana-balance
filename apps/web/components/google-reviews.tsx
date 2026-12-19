import { Star, ExternalLink, PenLine } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { ReviewsCarousel } from '@/components/reviews-carousel'
import type { GoogleReviews as GoogleReviewsData } from '@/lib/google-reviews'

function Stars({ rating, size = 'w-4 h-4' }: { rating: number; size?: string }) {
  const full = Math.round(rating)
  return (
    <div className="flex gap-0.5" role="img" aria-label={`${rating.toLocaleString('de-CH')} von 5 Sternen`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={`${size} ${i < full ? 'fill-[#E7A93A] text-[#E7A93A]' : 'fill-transparent text-[#D9CFC4]'}`}
        />
      ))}
    </div>
  )
}

export function GoogleLogo({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.94l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
    </svg>
  )
}

export function GoogleReviews({ data }: { data: GoogleReviewsData | null | undefined }) {
  if (!data) return null

  return (
    <section id="bewertungen" className="py-20 bg-sana-cream">
      <div className="container mx-auto px-4 max-w-6xl">
        <Reveal>
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="h-px w-8 bg-sana-brown" />
              <span className="text-sm font-semibold tracking-[0.2em] text-sana-brown uppercase">
                Bewertungen
              </span>
              <div className="h-px w-8 bg-sana-brown" />
            </div>
            <h2 className="text-4xl lg:text-5xl font-serif font-bold text-[#6B5744] mb-6">
              Das sagen unsere Kundinnen und Kunden
            </h2>
            <a
              href={data.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 rounded-full bg-white px-6 py-3 shadow-sana hover:shadow-sana-lg transition-shadow"
            >
              <GoogleLogo />
              <span className="text-2xl font-bold text-[#6B5744]">
                {data.rating.toLocaleString('de-CH', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
              </span>
              <Stars rating={data.rating} size="w-5 h-5" />
              <span className="text-sm text-sana-brown">
                {data.total} {data.total === 1 ? 'Bewertung' : 'Bewertungen'} auf Google
              </span>
            </a>
          </div>
        </Reveal>

        {data.reviews.length > 0 && (
          <Reveal>
          <ReviewsCarousel label="Google-Bewertungen">
            {data.reviews.map((r, i) => (
                <figure key={`${r.author}-${i}`} className="flex flex-col h-full p-6 rounded-sana bg-white shadow-sana">
                  <div className="flex items-center gap-3 mb-3">
                    {r.authorPhoto ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={r.authorPhoto}
                        alt=""
                        width={40}
                        height={40}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div aria-hidden="true" className="w-10 h-10 rounded-full bg-sana-gold/30 flex items-center justify-center font-semibold text-[#6B5744]">
                        {r.author.charAt(0)}
                      </div>
                    )}
                    <figcaption className="min-w-0">
                      {r.authorUrl ? (
                        <a
                          href={r.authorUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block font-semibold text-[#6B5744] hover:underline truncate"
                        >
                          {r.author}
                        </a>
                      ) : (
                        <span className="block font-semibold text-[#6B5744] truncate">{r.author}</span>
                      )}
                      <span className="text-xs text-sana-brown">{r.relativeTime}</span>
                    </figcaption>
                  </div>
                  <Stars rating={r.rating} />
                  <blockquote className="mt-3 text-sana-brown leading-relaxed line-clamp-6">
                    {r.text}
                  </blockquote>
                  <div className="mt-auto pt-4 flex items-center gap-1.5 text-xs text-sana-brown">
                    <GoogleLogo />
                    <span>Bewertung auf Google</span>
                  </div>
                </figure>
            ))}
          </ReviewsCarousel>
          </Reveal>
        )}

        <Reveal>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
            <a
              href={data.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 border-2 border-[#6B5744] text-[#6B5744] hover:bg-[#6B5744] hover:text-white px-6 py-3 rounded-full transition-all duration-300 font-semibold"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              Alle Bewertungen ansehen
            </a>
            <a
              href={data.writeReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#6B5744] hover:bg-sana-brown text-white px-6 py-3 rounded-full transition-all duration-300 font-semibold"
            >
              <PenLine className="w-4 h-4" aria-hidden="true" />
              Bewertung schreiben
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
