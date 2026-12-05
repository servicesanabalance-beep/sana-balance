import { randomBytes } from 'crypto'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createServiceClient } from '@/lib/supabase/service'

// How long a slot stays reserved while the customer is on the Stripe payment page.
// Stripe requires a Checkout Session to live at least 30 minutes.
const SESSION_MINUTES = 31
const HOLD_MINUTES = 33

function zurichParts(iso: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Zurich',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(iso))
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const hour = get('hour') === '24' ? '00' : get('hour')
  return { date: `${get('day')}.${get('month')}.${get('year')}`, time: `${hour}:${get('minute')}` }
}

// Online booking: reserves the slot for a limited time and opens Stripe Checkout.
// The appointment only becomes "confirmed" after the webhook sees a successful payment.
export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY
  if (!secretKey || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: 'Online-Zahlung ist nicht konfiguriert' }, { status: 503 })
  }

  const body = await request.json()
  const serviceId = Number(body.serviceId)
  const availabilityId = Number(body.availabilityId)
  const firstName = String(body.firstName ?? '').trim()
  const lastName = String(body.lastName ?? '').trim()
  const email = String(body.email ?? '').trim()
  const phone = String(body.phone ?? '').trim()
  if (!Number.isInteger(serviceId) || !Number.isInteger(availabilityId) || !firstName || !lastName || !email || !phone) {
    return NextResponse.json({ error: 'Ungültige Angaben' }, { status: 400 })
  }

  const db = createServiceClient()

  // Free slots whose payment was never completed.
  await db.rpc('release_expired_holds')

  const { data: service } = await db
    .from('services')
    .select('id, name_de, price_eur, is_active')
    .eq('id', serviceId)
    .single()
  if (!service || !service.is_active || service.name_de.toLowerCase().includes('gutschein')) {
    return NextResponse.json({ error: 'Leistung nicht gefunden' }, { status: 404 })
  }

  // Atomically claim the slot: succeeds only if it is still free and in the future.
  const { data: slot } = await db
    .from('availability')
    .update({ is_booked: true })
    .eq('id', availabilityId)
    .eq('is_booked', false)
    .gt('start_time', new Date().toISOString())
    .select('id, start_time')
    .maybeSingle()
  if (!slot) {
    return NextResponse.json(
      { error: 'Dieser Termin ist leider nicht mehr verfügbar. Bitte wählen Sie einen anderen.' },
      { status: 409 },
    )
  }

  const releaseSlot = () => db.from('availability').update({ is_booked: false }).eq('id', availabilityId)

  const { data: appointment, error: insertError } = await db
    .from('appointments')
    .insert({
      client_id: null,
      service_id: serviceId,
      availability_id: availabilityId,
      status: 'pending',
      guest_first_name: firstName,
      guest_last_name: lastName,
      guest_email: email,
      guest_phone: phone,
      payment_method: 'online',
      payment_status: 'pending',
      hold_expires_at: new Date(Date.now() + HOLD_MINUTES * 60_000).toISOString(),
    })
    .select('id')
    .single()
  if (insertError || !appointment) {
    console.error('Online booking: insert failed', insertError)
    await releaseSlot()
    return NextResponse.json(
      { error: 'Buchung konnte nicht erstellt werden', detail: insertError ? `${insertError.code}: ${insertError.message}` : 'no row' },
      { status: 500 },
    )
  }

  const { date, time } = zurichParts(slot.start_time)
  const cancelToken = randomBytes(16).toString('hex')
  const origin = new URL(request.url).origin
  const stripe = new Stripe(secretKey)

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      expires_at: Math.floor(Date.now() / 1000) + SESSION_MINUTES * 60,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'chf',
            unit_amount: Math.round(Number(service.price_eur) * 100),
            product_data: { name: service.name_de.trim(), description: `Termin: ${date} · ${time}` },
          },
        },
      ],
      customer_email: email,
      invoice_creation: { enabled: true },
      metadata: {
        kind: 'appointment',
        appointment_id: String(appointment.id),
        availability_id: String(availabilityId),
        cancel_token: cancelToken,
        service_id: String(service.id),
        service_name: service.name_de.trim(),
        client_name: `${firstName} ${lastName}`,
        client_phone: phone,
        client_email: email,
        date,
        time,
      },
      success_url: `${origin}/booking/bezahlt?type=appointment`,
      cancel_url: `${origin}/booking/abgebrochen?apt=${appointment.id}&token=${cancelToken}`,
    })

    await db.from('appointments').update({ stripe_session_id: session.id }).eq('id', appointment.id)
    return NextResponse.json({ url: session.url })
  } catch (err) {
    console.error('Online booking: Stripe session failed', err)
    await db.from('appointments').delete().eq('id', appointment.id)
    await releaseSlot()
    return NextResponse.json({ error: 'Zahlung konnte nicht gestartet werden' }, { status: 502 })
  }
}
