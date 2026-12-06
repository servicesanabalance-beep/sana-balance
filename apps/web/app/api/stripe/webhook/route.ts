import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { Resend } from 'resend'
import { createServiceClient } from '@/lib/supabase/service'
import { buildVoucherPdf } from '@/lib/voucher-pdf'

const ADMIN_EMAIL = 'kontakt@sanabalance.ch'
const FROM_ADDRESS = process.env.RESEND_FROM || 'SanaBalance <kontakt@sanabalance.ch>'

const esc = (v: string) => v.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

type Attachment = { filename: string; content: Buffer }

async function sendMail(to: string | undefined, subject: string, html: string, replyTo?: string, attachments?: Attachment[]) {
  if (!to || !process.env.RESEND_API_KEY) {
    console.log('Stripe webhook (no email sent):', subject)
    return
  }
  try {
    await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: FROM_ADDRESS,
      to,
      subject,
      html,
      ...(replyTo ? { replyTo } : {}),
      ...(attachments?.length ? { attachments } : {}),
    })
  } catch (err) {
    console.error('Stripe webhook: email failed', err)
  }
}

// Stripe calls this after a payment finished (or a checkout session expired).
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

  const live = event.livemode
  // Test-mode events never email the real practice inbox or real customers.
  const adminTo = live ? ADMIN_EMAIL : process.env.TEST_NOTIFY_EMAIL
  const prefix = live ? '' : '[TEST] '

  try {
    // ── Customer left or never finished paying → free the reserved slot ──
    if (event.type === 'checkout.session.expired') {
      const session = event.data.object as Stripe.Checkout.Session
      if (session.metadata?.kind === 'appointment') {
        const db = createServiceClient()
        const { data: removed } = await db
          .from('appointments')
          .delete()
          .eq('stripe_session_id', session.id)
          .eq('payment_status', 'pending')
          .select('availability_id')
        for (const row of removed ?? []) {
          await db.from('availability').update({ is_booked: false }).eq('id', row.availability_id)
        }
      }
      return NextResponse.json({ received: true })
    }

    if (event.type !== 'checkout.session.completed') {
      return NextResponse.json({ received: true })
    }

    const session = event.data.object as Stripe.Checkout.Session
    if (session.payment_status !== 'paid') {
      return NextResponse.json({ received: true })
    }

    const m = session.metadata ?? {}
    const amountChf = (session.amount_total ?? 0) / 100
    const amount = amountChf.toFixed(2)
    const db = createServiceClient()

    // ── Voucher paid → create it with a unique number ──
    if (m.kind === 'voucher') {
      const { data: voucher } = await db
        .from('vouchers')
        .upsert(
          {
            service_id: Number(m.service_id) || null,
            service_name: m.service_name ?? 'Gutschein',
            amount_chf: amountChf,
            buyer_name: m.client_name ?? '',
            buyer_email: m.client_email ?? '',
            buyer_phone: m.client_phone || null,
            recipient_name: m.recipient_name || null,
            stripe_session_id: session.id,
          },
          { onConflict: 'stripe_session_id', ignoreDuplicates: true },
        )
        .select('code')
        .maybeSingle()

      // null = already processed on an earlier delivery of this event → no duplicate mails
      if (voucher) {
        let attachments: Attachment[] | undefined
        try {
          const pdf = await buildVoucherPdf({
            code: voucher.code,
            amountChf,
            serviceName: m.service_name ?? 'Gutschein',
            recipientName: m.recipient_name || null,
            buyerName: m.client_name ?? '',
            issuedAt: new Date(),
          })
          attachments = [{ filename: `SanaBalance-Gutschein-${voucher.code}.pdf`, content: Buffer.from(pdf) }]
        } catch (err) {
          console.error('Stripe webhook: voucher PDF failed', err)
        }
        const recipientLine = m.recipient_name ? `<p><strong>Für:</strong> ${esc(m.recipient_name)}</p>` : ''
        await sendMail(
          adminTo,
          `${prefix}Gutschein gekauft: ${voucher.code}`,
          `<h2>Neuer Gutschein bezahlt</h2>
           <p><strong>Gutschein-Nr.:</strong> ${voucher.code}</p>
           <p><strong>Leistung:</strong> ${esc(m.service_name ?? '')}</p>
           <p><strong>Betrag:</strong> ${amount} CHF</p>
           <p><strong>Käufer/in:</strong> ${esc(m.client_name ?? '')}</p>
           ${recipientLine}
           <p><strong>E-Mail:</strong> ${esc(m.client_email ?? '')}</p>
           <p><strong>Telefon:</strong> ${esc(m.client_phone ?? '')}</p>
           <p><strong>Bitte Kunde kontaktieren</strong>, um den Gutschein zu übergeben bzw. einen Termin zu vereinbaren.</p>
           <p>Der Gutschein liegt als PDF bei.</p>`,
          m.client_email || undefined,
          attachments,
        )
        await sendMail(
          live ? m.client_email : process.env.TEST_NOTIFY_EMAIL,
          `${prefix}Ihr SanaBalance Gutschein ${voucher.code}`,
          `<h2>Vielen Dank für Ihren Einkauf!</h2>
           <p>Ihr Gutschein <strong>${esc(m.service_name ?? '')}</strong> (${amount} CHF) ist bezahlt.</p>
           <p><strong>Gutschein-Nr.: ${voucher.code}</strong></p>
           ${m.recipient_name ? `<p>Ausgestellt für: ${esc(m.recipient_name)}</p>` : ''}
           <p>Ihren Gutschein finden Sie als <strong>PDF im Anhang</strong> – zum Ausdrucken oder Verschenken. Bitte halten Sie die Nummer bei der Einlösung bereit.</p>
           <p>Wir melden uns in Kürze bei Ihnen, um einen Termin zu vereinbaren.</p>
           <p>Herzliche Grüsse<br>SanaBalance</p>`,
          ADMIN_EMAIL,
          attachments,
        )
      }
      return NextResponse.json({ received: true })
    }

    // ── Appointment paid → confirm it ──
    if (m.kind === 'appointment') {
      const { data: confirmed } = await db
        .from('appointments')
        .update({
          status: 'confirmed',
          payment_status: 'paid',
          paid_at: new Date().toISOString(),
          hold_expires_at: null,
        })
        .eq('stripe_session_id', session.id)
        .eq('payment_status', 'pending')
        .select('id')

      if (confirmed && confirmed.length > 0) {
        // Same booking emails (practice + customer, with calendar file) as for pay-on-site bookings.
        if (live) {
          try {
            await fetch(new URL('/api/send-booking-email', request.url), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                clientEmail: m.client_email,
                clientName: m.client_name,
                clientPhone: m.client_phone,
                serviceName: m.service_name,
                date: m.date,
                time: m.time,
                adminEmail: ADMIN_EMAIL,
              }),
            })
          } catch (err) {
            console.error('Stripe webhook: booking email failed', err)
          }
        }
        await sendMail(
          adminTo,
          `${prefix}Online bezahlt: ${m.service_name ?? ''} ${m.date ?? ''} ${m.time ?? ''}`,
          `<h2>Termin online bezahlt</h2>
           <p><strong>Leistung:</strong> ${esc(m.service_name ?? '')}</p>
           <p><strong>Betrag:</strong> ${amount} CHF (bezahlt)</p>
           <p><strong>Termin:</strong> ${esc(m.date ?? '')} ${esc(m.time ?? '')}</p>
           <p><strong>Name:</strong> ${esc(m.client_name ?? '')}</p>
           <p><strong>E-Mail:</strong> ${esc(m.client_email ?? '')}</p>
           <p><strong>Telefon:</strong> ${esc(m.client_phone ?? '')}</p>`,
          m.client_email || undefined,
        )
      } else {
        // Paid, but no matching pending appointment (e.g. already processed, or the hold was lost).
        const { data: already } = await db
          .from('appointments')
          .select('id')
          .eq('stripe_session_id', session.id)
          .eq('payment_status', 'paid')
        if (!already || already.length === 0) {
          await sendMail(
            adminTo,
            `${prefix}ACHTUNG: Zahlung ohne Termin – bitte prüfen`,
            `<p>Eine Zahlung über ${amount} CHF ist eingegangen, aber der Termin konnte nicht zugeordnet werden.</p>
             <p>${esc(m.client_name ?? '')} · ${esc(m.client_email ?? '')} · ${esc(m.client_phone ?? '')}<br>
             ${esc(m.service_name ?? '')} · ${esc(m.date ?? '')} ${esc(m.time ?? '')}<br>
             Stripe-Session: ${session.id}</p>`,
          )
        }
      }
    }
  } catch (err) {
    // Non-2xx makes Stripe retry the event later.
    console.error('Stripe webhook handler failed', err)
    return NextResponse.json({ error: 'Handler failed' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
