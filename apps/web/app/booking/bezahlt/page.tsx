import Link from 'next/link'
import { CheckCircle } from 'lucide-react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@sana-balance/ui'

export const metadata = { title: 'Zahlung erfolgreich', robots: { index: false } }

export default async function BezahltPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams
  const isVoucher = type === 'voucher'
  return (
    <>
      <Header />
      <main className="pt-20 min-h-[60vh] flex items-center">
        <div className="container-sana text-center max-w-xl py-16">
          <CheckCircle className="mx-auto h-16 w-16 text-sana-gold mb-6" aria-hidden="true" />
          <h1 className="text-3xl font-serif font-semibold text-sana-brown-dark mb-3">Vielen Dank für Ihre Zahlung!</h1>
          <p className="text-sana-brown mb-8">
            {isVoucher
              ? 'Ihre Zahlung ist eingegangen. Wir melden uns in Kürze bei Ihnen, um den Gutschein zu übergeben und einen Termin zu vereinbaren. Die Gutschein-Nummer und die Rechnung erhalten Sie per E-Mail.'
              : 'Ihre Zahlung ist eingegangen. Eine Zahlungsbestätigung und die Rechnung erhalten Sie per E-Mail.'}
          </p>
          <Button asChild size="lg">
            <Link href="/">Zur Startseite</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </>
  )
}
