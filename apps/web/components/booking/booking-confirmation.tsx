'use client'

import { useState } from 'react'
import { Button, Card, CardHeader, CardTitle, CardContent } from '@sana-balance/ui'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'
import { Calendar, Clock, CheckCircle, Download, CreditCard } from 'lucide-react'
import { generateIcsContent, downloadIcsFile } from '@/utils/calendar'

interface BookingConfirmationProps {
  service: any
  date: Date
  time: string
  availabilityId: number
  onBack: () => void
}

export function BookingConfirmation({ service, date, time, availabilityId, onBack }: BookingConfirmationProps) {
  const [isConfirmed, setIsConfirmed] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [isPaying, setIsPaying] = useState(false)
  const [payMethod, setPayMethod] = useState<'onsite' | 'online'>('onsite')
  const [payError, setPayError] = useState<string | null>(null)

  /** Opens Stripe Checkout. Returns true when the browser is being redirected. */
  const startPayment = async (): Promise<boolean> => {
    setIsPaying(true)
    setPayError(null)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: service.id,
          clientName: `${firstName.trim()} ${lastName.trim()}`.trim(),
          clientEmail: email.trim(),
          clientPhone: phone.trim(),
          date: format(date, 'dd.MM.yyyy'),
          time,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.url) throw new Error(data.error || 'Zahlung konnte nicht gestartet werden')
      window.location.href = data.url
      return true
    } catch (err: any) {
      setPayError(err.message || 'Zahlung konnte nicht gestartet werden')
      setIsPaying(false)
      return false
    }
  }

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()

      // Make sure we always insert as anon (in case of stale session)
      try { await supabase.auth.signOut() } catch {}

      const trimmedFirst = firstName.trim()
      const trimmedLast = lastName.trim()
      const trimmedEmail = email.trim()
      const trimmedPhone = phone.trim()
      const clientName = `${trimmedFirst} ${trimmedLast}`.trim()

      // Create appointment with the selected availability slot (guest booking)
      const { error: appointmentError } = await supabase
        .from('appointments')
        .insert({
          client_id: null,
          service_id: parseInt(service.id),
          availability_id: availabilityId,
          status: 'confirmed',
          guest_first_name: trimmedFirst,
          guest_last_name: trimmedLast,
          guest_email: trimmedEmail,
          guest_phone: trimmedPhone,
        })

      if (appointmentError) throw appointmentError

      // Mark the availability slot as booked
      const { error: updateError } = await supabase
        .from('availability')
        .update({ is_booked: true })
        .eq('id', availabilityId)

      if (updateError) throw updateError

      // Send booking emails (admin always gets one)
      try {
        const emailResponse = await fetch('/api/send-booking-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientEmail: trimmedEmail,
            clientName,
            clientPhone: trimmedPhone,
            serviceName: service.title,
            date: format(date, 'dd.MM.yyyy'),
            time,
            adminEmail: 'kontakt@sanabalance.ch',
          }),
        })
        const emailResult = await emailResponse.json()
        if (!emailResponse.ok) {
          console.error('❌ Email API failed:', emailResult)
        }
      } catch (emailError) {
        console.error('❌ Failed to send email:', emailError)
      }

      // Booking is saved. If the client chose to pay online, continue straight to Stripe.
      if (payMethod === 'online' && (await startPayment())) return

      setIsConfirmed(true)
    } catch (err: any) {
      setError(err.message || 'Fehler beim Erstellen des Termins')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownloadCalendar = () => {
    const [hours, minutes] = time.split(':')
    const startDate = new Date(date)
    startDate.setHours(parseInt(hours || '0'), parseInt(minutes || '0'), 0)
    
    const endDate = new Date(startDate)
    endDate.setMinutes(endDate.getMinutes() + parseInt(service.duration))

    const icsContent = generateIcsContent({
      title: `${service.title} - SanaBalance`,
      description: `Termin für ${service.title} bei SanaBalance`,
      location: 'SanaBalance Praxis',
      startDate,
      endDate,
    })

    downloadIcsFile(icsContent, 'sanabalance-termin.ics')
  }

  if (isConfirmed) {
    return (
      <div className="text-center space-y-6">
        <div className="flex justify-center">
          <div className="rounded-full bg-[#C9A87C]/20 p-6">
            <CheckCircle className="h-16 w-16 text-[#8B7355]" />
          </div>
        </div>
        <div>
          <h2 className="text-3xl font-serif font-semibold text-[#6B5744] mb-2">
            Hallo {firstName || 'und vielen Dank'}!
          </h2>
          <p className="text-lg text-[#8B7355] mb-2">
            Vielen Dank für Ihre Buchung!
          </p>
          <p className="text-base text-[#8B7355]">
            Wir haben Ihnen eine Bestätigung per E-Mail gesendet.
          </p>
        </div>
        <Card className="max-w-md mx-auto bg-white border-2 border-[#E8DDD3] shadow-xl">
          <CardHeader>
            <CardTitle className="text-[#6B5744]">Termindetails</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-[#8B7355] mb-1">Massage</p>
              <p className="font-semibold text-[#6B5744]">{service.title}</p>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#8B7355]" />
              <p className="text-[#6B5744]">
                {format(date, 'EEEE, dd. MMMM yyyy', { locale: de })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#8B7355]" />
              <p className="text-[#6B5744]">{time} Uhr</p>
            </div>
            <div className="pt-4 border-t border-[#E8DDD3]">
              <div className="flex justify-between">
                <span className="text-[#8B7355]">Dauer</span>
                <span className="font-semibold text-[#6B5744]">{service.duration} Min</span>
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-[#8B7355]">Preis</span>
                <span className="font-semibold text-[#6B5744]">{service.price} CHF</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="flex flex-col gap-3 max-w-md mx-auto">
          {payMethod === 'online' ? (
            <>
              <p className="text-sm text-[#6B5744] text-center">
                Ihr Termin ist gebucht, die Online-Zahlung wurde noch nicht abgeschlossen.
              </p>
              <Button onClick={startPayment} disabled={isPaying} className="w-full">
                <CreditCard className="h-4 w-4 mr-2" />
                {isPaying ? 'Weiterleitung …' : `Jetzt online bezahlen (${service.price} CHF)`}
              </Button>
              {payError && <p className="text-sm text-red-600 text-center">{payError}</p>}
            </>
          ) : (
            <p className="text-sm text-[#6B5744] text-center bg-[#F5EBDD] rounded-lg p-3">
              <strong>Bezahlung:</strong> vor Ort in der Praxis.
            </p>
          )}
          <Button onClick={handleDownloadCalendar} variant="outline" className="w-full">
            <Download className="h-4 w-4 mr-2" />
            Zum Kalender hinzufügen
          </Button>
          <Button asChild className="w-full">
            <a href="/">Zurück zur Startseite</a>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-serif font-semibold text-[#6B5744] mb-2">
          Termin bestätigen
        </h2>
        <p className="text-[#8B7355]">
          Bitte überprüfen Sie Ihre Buchungsdetails
        </p>
      </div>

      <Card className="max-w-md mx-auto bg-white border-2 border-[#E8DDD3] shadow-xl">
        <CardHeader>
          <CardTitle className="text-[#6B5744]">Ihre Buchung</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm text-[#8B7355] mb-1">Massage</p>
            <p className="font-semibold text-[#6B5744]">{service.title}</p>
            <p className="text-sm text-[#8B7355] mt-1">{service.description}</p>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#8B7355]" />
            <p className="text-[#6B5744]">
              {format(date, 'EEEE, dd. MMMM yyyy', { locale: de })}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#8B7355]" />
            <p className="text-[#6B5744]">{time} Uhr</p>
          </div>

          <div className="pt-4 border-t border-[#E8DDD3]">
            <div className="flex justify-between">
              <span className="text-[#8B7355]">Dauer</span>
              <span className="font-semibold text-[#6B5744]">{service.duration} Minuten</span>
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-[#8B7355]">Preis</span>
              <span className="text-xl font-serif font-semibold text-[#6B5744]">
                {service.price} CHF
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleConfirm} className="max-w-md mx-auto space-y-4">
        <Card className="bg-white border-2 border-[#E8DDD3] shadow-xl">
          <CardHeader>
            <CardTitle className="text-[#6B5744]">Ihre Kontaktdaten</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#6B5744] mb-1">Vorname *</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E8DDD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A87C] bg-white text-[#6B5744]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#6B5744] mb-1">Nachname *</label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E8DDD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A87C] bg-white text-[#6B5744]"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#6B5744] mb-1">E-Mail *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-[#E8DDD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A87C] bg-white text-[#6B5744]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#6B5744] mb-1">Telefon *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 border border-[#E8DDD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A87C] bg-white text-[#6B5744]"
              />
            </div>
            <p className="text-xs text-[#8B7355]">
              Sie erhalten eine Bestätigung per E-Mail. Wir kontaktieren Sie bei Fragen telefonisch.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white border-2 border-[#E8DDD3] shadow-xl">
          <CardHeader>
            <CardTitle className="text-[#6B5744]">Bezahlung</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {([
              { value: 'onsite', title: 'Vor Ort in der Praxis bezahlen', hint: 'Bar oder nach Absprache beim Termin.' },
              { value: 'online', title: 'Jetzt online bezahlen', hint: 'Sicher per Karte (TWINT, sofern verfügbar). Rechnung per E-Mail.' },
            ] as const).map((opt) => (
              <label
                key={opt.value}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 p-3 transition-colors ${
                  payMethod === opt.value ? 'border-[#C9A87C] bg-[#F5EBDD]' : 'border-[#E8DDD3] bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="payMethod"
                  value={opt.value}
                  checked={payMethod === opt.value}
                  onChange={() => setPayMethod(opt.value)}
                  className="mt-1 h-4 w-4 accent-[#C9A87C]"
                />
                <span>
                  <span className="block font-medium text-[#6B5744]">{opt.title}</span>
                  <span className="block text-sm text-[#8B7355]">{opt.hint}</span>
                </span>
              </label>
            ))}
          </CardContent>
        </Card>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        <div className="flex gap-4">
          <Button type="button" variant="outline" onClick={onBack} className="flex-1" disabled={isLoading}>
            Zurück
          </Button>
          <Button type="submit" disabled={isLoading} className="flex-1">
            {isLoading ? 'Wird gebucht...' : payMethod === 'online' ? 'Buchen & online bezahlen' : 'Jetzt buchen'}
          </Button>
        </div>
      </form>
    </div>
  )
}
