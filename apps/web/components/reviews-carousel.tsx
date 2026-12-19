'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

/**
 * Horizontal carousel built on native scroll-snap: swipe on touch devices,
 * arrows and dots on any screen. All slides are in the HTML, so crawlers
 * still read every review.
 */
export function ReviewsCarousel({ children, label }: { children: React.ReactNode[]; label: string }) {
  const trackRef = useRef<HTMLDivElement>(null)
  // Scroll positions the track can stop at: each slide's start, clamped to the end.
  const [stops, setStops] = useState<number[]>([0])
  const [page, setPage] = useState(0)

  const measure = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const first = (el.children[0] as HTMLElement | undefined)?.offsetLeft ?? 0
    const positions: number[] = []
    for (const child of Array.from(el.children) as HTMLElement[]) {
      const pos = Math.min(child.offsetLeft - first, max)
      if (!positions.some((p) => Math.abs(p - pos) < 4)) positions.push(pos)
    }
    const list = positions.length ? positions : [0]
    setStops(list)
    let nearest = 0
    list.forEach((p, i) => {
      if (Math.abs(p - el.scrollLeft) < Math.abs((list[nearest] ?? 0) - el.scrollLeft)) nearest = i
    })
    setPage(nearest)
  }, [])
  const pages = stops.length

  useEffect(() => {
    measure()
    const el = trackRef.current
    if (!el) return
    el.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      el.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [measure])

  const scrollToPage = (p: number) => {
    const el = trackRef.current
    if (!el) return
    const target = stops[Math.max(0, Math.min(p, stops.length - 1))] ?? 0
    el.scrollTo({ left: target, behavior: 'smooth' })
  }

  const arrow =
    'hidden md:flex absolute top-1/2 -translate-y-1/2 z-10 w-11 h-11 items-center justify-center rounded-full bg-white text-[#6B5744] shadow-sana hover:shadow-sana-lg disabled:opacity-0 disabled:pointer-events-none transition-all'

  return (
    <div className="relative" role="region" aria-roledescription="Karussell" aria-label={label}>
      <button
        type="button"
        onClick={() => scrollToPage(page - 1)}
        disabled={page === 0}
        aria-label="Vorherige Bewertungen"
        className={`${arrow} -left-5`}
      >
        <ChevronLeft className="w-5 h-5" aria-hidden="true" />
      </button>

      <div
        ref={trackRef}
        className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 -mx-4 px-4 md:mx-0 md:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children.map((child, i) => (
          <div
            key={i}
            className="snap-start shrink-0 w-[85%] sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
          >
            {child}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => scrollToPage(page + 1)}
        disabled={page >= pages - 1}
        aria-label="Weitere Bewertungen"
        className={`${arrow} -right-5`}
      >
        <ChevronRight className="w-5 h-5" aria-hidden="true" />
      </button>

      {pages > 1 && (
        <div className="flex justify-center gap-1 mt-6">
          {Array.from({ length: pages }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => scrollToPage(i)}
              aria-label={`Seite ${i + 1} von ${pages}`}
              aria-current={i === page ? 'true' : undefined}
              className="p-2"
            >
              <span
                className={`block h-2 rounded-full transition-all ${
                  i === page ? 'w-6 bg-[#6B5744]' : 'w-2 bg-[#6B5744]/30'
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
