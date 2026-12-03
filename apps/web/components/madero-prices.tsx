'use client'

import { useServices } from '@/hooks/use-services'

// Shown until the services table contains Maderotherapie rows (DB values win once present).
const FALLBACK_ROWS = [
  { id: 'fallback-50', name_de: 'Maderotherapie Bauch, Beine & Po', duration_minutes: 50, price_eur: 90 },
  { id: 'fallback-75', name_de: 'Maderotherapie Ganzkörper', duration_minutes: 75, price_eur: 130 },
]

/** Madero prices from the services table (rows starting with "Maderotherapie"). */
export function MaderoPrices() {
  const { data } = useServices()
  const dbRows = (data ?? [])
    .filter((s) => s.name_de.trim().toLowerCase().startsWith('maderotherapie'))
    .sort((a, b) => a.duration_minutes - b.duration_minutes)
  const rows = dbRows.length > 0 ? dbRows : FALLBACK_ROWS

  return (
    <ul className="divide-y divide-sana-beige rounded-2xl border-2 border-sana-beige bg-white shadow-md overflow-hidden">
      {rows.map((s) => (
        <li key={s.id} className="flex items-center justify-between gap-4 px-5 py-4 md:px-6">
          <div>
            <p className="font-serif font-semibold text-sana-brown-dark">{s.name_de}</p>
            <p className="text-sm text-sana-brown">{s.duration_minutes} Minuten</p>
          </div>
          <p className="text-lg font-semibold text-sana-brown-dark whitespace-nowrap">{s.price_eur} CHF</p>
        </li>
      ))}
    </ul>
  )
}
