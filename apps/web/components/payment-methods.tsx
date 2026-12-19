// Simple payment badges (own drawings, not official brand artwork).
const badge = 'inline-flex items-center justify-center h-8 min-w-[56px] px-3 rounded-md border text-xs font-bold select-none'

export function PaymentMethods({ variant = 'light' }: { variant?: 'light' | 'dark' }) {
  const dark = variant === 'dark'
  const base = dark ? 'bg-white border-white/20' : 'bg-white border-[#E8DDD3]'
  return (
    <div className="text-center">
      <p className={`text-sm mb-3 ${dark ? 'text-white/80' : 'text-[#7D6750]'}`}>
        Bezahlen Sie sicher online – mit TWINT, Karte, Apple Pay oder Google Pay – oder bequem vor Ort.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Zahlungsarten">
        <span className={`${badge} ${base}`} style={{ color: '#000', letterSpacing: '0.08em' }}>TWINT</span>
        <span className={`${badge} ${base}`} style={{ color: '#1A1F71', fontStyle: 'italic', fontSize: 14 }}>VISA</span>
        <span className={`${badge} ${base} gap-0`} role="img" aria-label="Mastercard">
          <span className="inline-block w-4 h-4 rounded-full" style={{ background: '#EB001B' }} />
          <span className="inline-block w-4 h-4 rounded-full -ml-1.5" style={{ background: '#F79E1B', opacity: 0.9 }} />
        </span>
        <span className={`${badge} ${base}`} style={{ color: '#000' }}> Pay</span>
        <span className={`${badge} ${base}`} style={{ color: '#5F6368' }}>G Pay</span>
        <span className={`${badge} ${base}`} style={{ color: '#6B5744' }}>Vor Ort</span>
      </div>
    </div>
  )
}
