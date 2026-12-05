import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { Resend } from 'resend'

const ADMIN_EMAIL = 'kontakt@sanabalance.ch'
const FROM_ADDRESS = process.env.RESEND_FROM || 'SanaBalance <kontakt@sanabalance.ch>'

const esc = (v: string) => v.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

// Stripe calls this after a successful payment. We tell the practice who paid for what.
export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!secretKey || !webhookSecret) {
    return NextResponse.json({ error: 'Stripe webhook is not configured' }, { status: 503 })
  }

  const stripe = new Stripe(secretKey)
  const payload = await request.text()
  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(payload, request.headers.get('stripe-signature') ?? '', webhookSecret)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    if (session.payment_status === 'paid') {
      const m = session.metadata ?? {}
      const isVoucher = m.kind === 'voucher'
      const amount = ((session.amount_total ?? 0) / 100).toFixed(2)
      const subject = `${event.livemode ? '' : '[TEST] '}${isVoucher ? 'Gutschein gekauft' : 'Online-Zahlung'}: ${m.service_name ?? ''}`
      const html = `
        <h2>${isVoucher ? 'Neuer Gutschein bezahlt' : 'Termin online bezahlt'}</h2>
        <p><strong>Leistung:</strong> ${esc(m.service_name ?? '')}</p>
        <p><strong>Betrag:</strong> ${amount} CHF</p>
        <p><strong>Name:</strong> ${esc(m.client_name ?? '')}</p>
        <p><strong>E-Mail:</strong> ${esc(m.client_email ?? '')}</p>
        <p><strong>Telefon:</strong> ${esc(m.client_phone ?? '')}</p>
        ${m.date ? `<p><strong>Termin:</strong> ${esc(m.date)} ${esc(m.time ?? '')}</p>` : ''}
        ${isVoucher ? '<p><strong>Bitte Kunde kontaktieren</strong>, um den Gutschein zu übergeben bzw. einen Termin zu vereinbaren.</p>' : ''}
      `
      // Test-mode payments never email the real practice inbox unless TEST_NOTIFY_EMAIL is set.
      const to = event.livemode ? ADMIN_EMAIL : process.env.TEST_NOTIFY_EMAIL
      if (to && process.env.RESEND_API_KEY) {
        try {
          await new Resend(process.env.RESEND_API_KEY).emails.send({ from: FROM_ADDRESS, to, subject, html })
        } catch (err) {
          console.error('Stripe webhook: email failed', err)
        }
      } else {
        console.log('Stripe webhook (no email sent):', subject, m)
      }
    }
  }

  return NextResponse.json({ received: true })
}
