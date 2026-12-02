'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import { X } from 'lucide-react'

type ZoomImageProps = {
  src: string
  alt: string
  width: number
  height: number
  className?: string
  sizes?: string
  priority?: boolean
}

/** Image that opens in a fullscreen lightbox when clicked. */
export function ZoomImage({ src, alt, width, height, className = '', sizes, priority }: ZoomImageProps) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${alt} – vergrössern`}
        className="block w-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-sana-gold rounded-2xl"
      >
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={sizes}
          priority={priority}
          className={className}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
          onClick={() => setOpen(false)}
        >
          <div className="relative w-screen h-[100dvh]">
            <Image src={src} alt={alt} fill sizes="100vw" quality={90} className="object-contain" priority />
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setOpen(false)
            }}
            aria-label="Schliessen"
            className="absolute top-4 right-4 p-3 rounded-full bg-black/50 text-white hover:bg-black/70 backdrop-blur-sm"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      )}
    </>
  )
}
