'use client'

import { useState } from 'react'
import { Button, Card, CardHeader, CardTitle, CardContent } from '@sana-balance/ui'
import { Gift, CreditCard } from 'lucide-react'

interface VoucherCheckoutProps {
  service: any
  onBack: () => void
}

const inputClass =
  'w-full px-3 py-2 border border-[#E8DDD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A87C] bg-white text-[#6B5744]'

export function VoucherCheckout({ service, onBack }: VoucherCheckoutProps) {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [recipient, setRecipient] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'voucher',
          serviceId: service.id,
          clientName: `${firstName.trim()} ${lastName.trim()}`.trim(),
          clientEmail: email.trim(),
          clientPhone: phone.trim(),
          recipientName: recipient.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.url) throw new Error(data.error || 'Zahlung konnte nicht gestartet werden')
      window.location.href = data.url
    } catch (err: any) {
      setError(err.message || 'Zahlung konnte nicht gestartet werden')
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-serif font-semibold text-[#6B5744] mb-2">Gutschein kaufen</h2>
        <p className="text-[#8B7355]">Ein Gutschein hat kein Datum – Sie bezahlen direkt online.</p>
      </div>

      <Card className="max-w-md mx-auto bg-white border-2 border-[#E8DDD3] shadow-xl">
        <CardHeader>
          <CardTitle className="text-[#6B5744] flex items-center gap-2">
            <Gift className="h-5 w-5" /> Ihr Gutschein
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="font-semibold text-[#6B5744]">{service.title.trim()}</p>
          {service.description && <p className="text-sm text-[#8B7355]">{service.description}</p>}
          <div className="flex justify-between pt-3 border-t border-[#E8DDD3]">
            <span className="text-[#8B7355]">Preis</span>
            <span className="text-xl font-serif font-semibold text-[#6B5744]">{service.price} CHF</span>
          </div>
          <p className="text-sm text-[#6B5744] bg-[#F5EBDD] rounded-lg p-3">
            <strong>So geht es weiter:</strong> Nach der Zahlung melden wir uns bei Ihnen, um den Gutschein zu übergeben
            und einen Termin zu vereinbaren.
          </p>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className="max-w-md mx-auto space-y-4">
        <Card className="bg-white border-2 border-[#E8DDD3] shadow-xl">
          <CardHeader>
            <CardTitle className="text-[#6B5744]">Ihre Kontaktdaten</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#6B5744] mb-1">Vorname *</label>
                <input type="text" required value={firstName} onChange={(e) => setFirstName(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#6B5744] mb-1">Nachname *</label>
                <input type="text" required value={lastName} onChange={(e) => setLastName(e.target.value)} className={inputClass} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#6B5744] mb-1">E-Mail *</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#6B5744] mb-1">Telefon *</label>
              <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#6B5744] mb-1">Für wen ist der Gutschein? (optional)</label>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Vor- und Nachname der beschenkten Person"
                maxLength={120}
                className={inputClass}
              />
            </div>
          </CardContent>
        </Card>

        {error && <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">{error}</div>}

        <div className="flex gap-4">
          <Button type="button" variant="outline" onClick={onBack} className="flex-1" disabled={loading}>
            Zurück
          </Button>
          <Button type="submit" disabled={loading} className="flex-1">
            <CreditCard className="h-4 w-4 mr-2" />
            {loading ? 'Weiterleitung …' : `Jetzt bezahlen (${service.price} CHF)`}
          </Button>
        </div>
      </form>
    </div>
  )
}
