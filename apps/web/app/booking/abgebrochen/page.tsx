'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@sana-balance/ui'

function Content() {
  const params = useSearchParams()
  const [state, setState] = useState<'working' | 'released' | 'failed'>('working')

  useEffect(() => {
    const apt = params.get('apt')
    const token = params.get('token')
    if (!apt || !token) {
      setState('failed')
      return
    }
    fetch('/api/booking/cancel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appointmentId: apt, token }),
    })
      .then((res) => setState(res.ok ? 'released' : 'failed'))
      .catch(() => setState('failed'))
  }, [params])

  return (
    <div className="container-sana text-center max-w-xl py-16">
      <h1 className="text-3xl font-serif font-semibold text-sana-brown-dark mb-3">Zahlung abgebrochen</h1>
      <p className="text-sana-brown mb-8">
        {state === 'working'
          ? 'Einen Moment bitte …'
          : state === 'released'
            ? 'Es wurde nichts abgebucht und Ihr reservierter Termin wurde wieder freigegeben. Sie können jederzeit erneut buchen.'
            : 'Es wurde nichts abgebucht. Ihr reservierter Termin wird innerhalb von ca. 30 Minuten automatisch wieder freigegeben. Sie können danach erneut buchen.'}
      </p>
      <Button asChild size="lg">
        <Link href="/booking">Erneut buchen</Link>
      </Button>
    </div>
  )
}

export default function AbgebrochenPage() {
  return (
    <>
      <Header />
      <main className="pt-20 min-h-[60vh] flex items-center">
        <Suspense fallback={null}>
          <Content />
        </Suspense>
      </main>
      <Footer />
    </>
  )
}
