import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createServiceClient } from '@/lib/supabase/service'

// The customer left the Stripe page without paying: release the reserved slot right away.
// A secret token (stored in the Stripe session metadata) proves the request comes from that customer.
export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY
  if (!secretKey) return NextResponse.json({ error: 'Not configured' }, { status: 503 })

  const { appointmentId, token } = await request.json()
  // Appointment ids are UUIDs.
  const id = String(appointmentId ?? '')
  if (!/^[0-9a-f-]{36}$/i.test(id) || typeof token !== 'string' || !token) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const db = createServiceClient()
  const { data: appt } = await db
    .from('appointments')
    .select('id, availability_id, stripe_session_id, payment_status')
    .eq('id', id)
    .eq('payment_method', 'online')
    .maybeSingle()
  if (!appt || appt.payment_status !== 'pending' || !appt.stripe_session_id) {
    return NextResponse.json({ released: false })
  }

  const stripe = new Stripe(secretKey)
  const session = await stripe.checkout.sessions.retrieve(appt.stripe_session_id)
  if (session.metadata?.cancel_token !== token) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 403 })
  }
  if (session.status === 'open') {
    await stripe.checkout.sessions.expire(session.id)
  }
  if (session.payment_status === 'paid') {
    return NextResponse.json({ released: false })
  }

  await db.from('appointments').delete().eq('id', id).eq('payment_status', 'pending')
  await db.from('availability').update({ is_booked: false }).eq('id', appt.availability_id)
  return NextResponse.json({ released: true })
}
