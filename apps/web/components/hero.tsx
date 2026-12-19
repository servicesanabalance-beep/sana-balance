'use client'

import { useTranslations } from '@/lib/i18n'
import Link from 'next/link'
import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'
import { Button } from '@sana-balance/ui'
import { Star } from 'lucide-react'
import { GoogleLogo } from '@/components/google-reviews'

/** Time each hero slide stays visible, in milliseconds. */
const SLIDE_INTERVAL_MS = 4000

export function Hero({ rating }: { rating?: { rating: number; total: number } | null }) {
  const t = useTranslations('hero')
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  const slideCount = 2

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const next = useCallback(() => setActive((i) => (i + 1) % slideCount), [])

  useEffect(() => {
    if (paused || reducedMotion) return
    const id = setInterval(next, SLIDE_INTERVAL_MS)
    return () => clearInterval(id)
  }, [paused, reducedMotion, next, active])

  const layer = (index: number) =>
    `transition-opacity duration-700 ease-in-out ${
      active === index ? 'opacity-100' : 'opacity-0 pointer-events-none'
    }`

  return (
    <section
      className="relative h-screen flex items-center overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Slide 1 background: Praxis */}
      <div className={`absolute inset-0 ${layer(0)}`} aria-hidden={active !== 0}>
        <Image
          src="https://images.unsplash.com/photo-1544161515-4ab6ce6db874?q=80&w=2070&auto=format&fit=crop"
          alt="Massage therapy background"
          fill
          className="object-cover animate-hero-zoom"
          priority
          quality={75}
          sizes="100vw"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-sana-cream/80 via-sana-cream/70 to-transparent" />
      </div>

      {/* Slide 2 background: Hotel Postresidenz am See, Arosa */}
      <div className={`absolute inset-0 ${layer(1)}`} aria-hidden={active !== 1}>
        <Image
          src="/arosa/postresidenz-aussen-abend.jpg"
          alt="Hotel Postresidenz am See in Arosa bei Nacht"
          fill
          className="object-cover"
          quality={75}
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/45 to-black/10" />
      </div>

      {/* Decorative Elements */}
      <div className="absolute inset-0 opacity-10 hidden md:block pointer-events-none">
        <div className="absolute top-20 right-10 md:right-20 w-64 h-64 md:w-96 md:h-96 bg-sana-gold rounded-full blur-3xl animate-float-slow" />
        <div className="absolute bottom-20 left-10 md:left-20 w-64 h-64 md:w-96 md:h-96 bg-sana-brown rounded-full blur-3xl animate-float-slow [animation-delay:4.5s]" />
      </div>

      <div className="container-sana relative z-10 w-full">
        {/* Both slides share one grid cell so the height never jumps. */}
        <div className="grid max-w-3xl">
          {/* Slide 1 text */}
          <div
            className={`col-start-1 row-start-1 self-center ${layer(0)}`}
            aria-hidden={active !== 0}
          >
            <div className="mb-6 inline-block animate-fade-up">
              <div className="w-16 h-1 bg-sana-gold rounded-full" />
            </div>

            <h1 className="heading-hero mb-6 animate-fade-up [animation-delay:120ms]">
              {t('title')}
            </h1>

            <p className="text-2xl md:text-2xl text-sana-black md:text-sana-brown mb-4 font-serif italic font-semibold md:font-normal animate-fade-up [animation-delay:240ms]">
              {t('subtitle')}
            </p>

            <p className="text-lg md:text-lg text-sana-brown-dark md:text-sana-brown mb-8 max-w-2xl leading-relaxed animate-fade-up [animation-delay:360ms]">
              {t('description')}
            </p>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 animate-fade-up [animation-delay:480ms]">
              <Button asChild size="lg">
                <Link href="/booking" tabIndex={active === 0 ? 0 : -1}>
                  {t('cta')}
                </Link>
              </Button>
              {rating && (
                <a
                  href="#bewertungen"
                  tabIndex={active === 0 ? 0 : -1}
                  aria-label={`${rating.rating.toLocaleString('de-CH')} von 5 Sternen, ${rating.total} Google-Bewertungen`}
                  className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white/90 backdrop-blur-sm px-3 sm:px-4 py-2.5 shadow-sana hover:bg-white transition-colors"
                >
                  <GoogleLogo className="w-4 h-4" />
                  <Star className="w-4 h-4 fill-[#E7A93A] text-[#E7A93A]" aria-hidden="true" />
                  <span className="font-bold text-[#6B5744]">
                    {rating.rating.toLocaleString('de-CH', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                  </span>
                  <span className="text-sm text-[#6B5744] sm:hidden">({rating.total})</span>
                  <span className="text-sm text-[#6B5744] hidden sm:inline">
                    · {rating.total} Google-{rating.total === 1 ? 'Bewertung' : 'Bewertungen'}
                  </span>
                </a>
              )}
            </div>
          </div>

          {/* Slide 2 text: Arosa */}
          <div
            className={`col-start-1 row-start-1 self-center ${layer(1)}`}
            aria-hidden={active !== 1}
          >
            <div className="mb-6 inline-block">
              <div className="w-16 h-1 bg-sana-gold rounded-full" />
            </div>

            <p className="text-sm md:text-base uppercase tracking-[0.25em] text-sana-gold font-semibold mb-4">
              {t('arosa.label')}
            </p>

            <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-white mb-4 md:mb-6">
              {t('arosa.title')}
            </h2>

            <p className="text-base md:text-xl text-white/90 mb-6 md:mb-8 max-w-2xl leading-relaxed">
              {t('arosa.description')}
            </p>

            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/booking" tabIndex={active === 1 ? 0 : -1}>
                  {t('arosa.book')}
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="bg-white/10 text-white border-white/70 hover:bg-white hover:text-sana-brown-dark backdrop-blur-sm"
              >
                <Link href="/arosa" tabIndex={active === 1 ? 0 : -1}>
                  {t('arosa.more')}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-24 lg:bottom-10 left-0 right-0 z-10 flex justify-center gap-2">
        {Array.from({ length: slideCount }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Slide ${i + 1}`}
            aria-current={active === i}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              active === i
                ? 'w-8 bg-sana-gold'
                : `w-2.5 ${active === 1 ? 'bg-white/60' : 'bg-sana-brown/40'}`
            }`}
          />
        ))}
      </div>
    </section>
  )
}
