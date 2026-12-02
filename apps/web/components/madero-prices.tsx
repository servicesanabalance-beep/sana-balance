'use client'

import { useServices } from '@/hooks/use-services'

/** Madero prices straight from the services table (rows starting with "Maderotherapie"). */
export function MaderoPrices() {
  const { data, isLoading } = useServices()
  const rows = (data ?? [])
    .filter((s) => s.name_de.trim().toLowerCase().startsWith('maderotherapie'))
    .sort((a, b) => a.duration_minutes - b.duration_minutes)

  if (isLoading) return <p className="text-sana-brown">Preise werden geladen …</p>
  if (rows.length === 0) {
    return <p className="text-sana-brown">Preise erhalten Sie gerne auf Anfrage.</p>
  }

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
