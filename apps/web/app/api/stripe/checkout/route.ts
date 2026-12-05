import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

// Creates a Stripe Checkout Session (appointment payment or voucher purchase).
// The amount is read from the database (never trusted from the browser).
export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY
  if (!secretKey) {
    return NextResponse.json({ error: 'Stripe is not configured' }, { status: 503 })
  }

  const body = await request.json()
  const id = Number(body.serviceId)
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: 'Invalid service' }, { status: 400 })
  }
  const isVoucher = body.kind === 'voucher'
  const { clientEmail, clientName, clientPhone, date, time } = body as Record<string, string | undefined>

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
  const { data: service, error } = await supabase
    .from('services')
    .select('id, name_de, price_eur, is_active')
    .eq('id', id)
    .single()

  if (error || !service || !service.is_active) {
    return NextResponse.json({ error: 'Service not found' }, { status: 404 })
  }
  // A voucher can only be bought through a voucher service.
  if (isVoucher && !service.name_de.toLowerCase().includes('gutschein')) {
    return NextResponse.json({ error: 'Not a voucher' }, { status: 400 })
  }

  const stripe = new Stripe(secretKey)
  const origin = new URL(request.url).origin
  const description = isVoucher
    ? 'Gutschein – wir melden uns nach der Zahlung zur Terminvereinbarung.'
    : [date, time].filter(Boolean).join(' · ')
      ? `Termin: ${[date, time].filter(Boolean).join(' · ')}`
      : undefined

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'chf',
          unit_amount: Math.round(Number(service.price_eur) * 100),
          product_data: {
            name: service.name_de.trim(),
            ...(description ? { description } : {}),
          },
        },
      },
    ],
    ...(clientEmail ? { customer_email: clientEmail } : {}),
    invoice_creation: { enabled: true },
    metadata: {
      kind: isVoucher ? 'voucher' : 'appointment',
      service_id: String(service.id),
      service_name: service.name_de.trim(),
      client_name: clientName ?? '',
      client_phone: clientPhone ?? '',
      client_email: clientEmail ?? '',
      date: date ?? '',
      time: time ?? '',
    },
    success_url: `${origin}/booking/bezahlt?type=${isVoucher ? 'voucher' : 'appointment'}`,
    cancel_url: `${origin}/booking`,
  })

  return NextResponse.json({ url: session.url })
}
