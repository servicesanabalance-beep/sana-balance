'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent } from '@sana-balance/ui'
import { Search, Gift, FileDown } from 'lucide-react'
import { tableReportPdf, downloadPdf } from '@/lib/pdf-reports'
import { BackButton } from '@/components/back-button'
import { createClient } from '@/lib/supabase/client'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'

interface Voucher {
  id: number
  code: string
  service_name: string
  amount_chf: number
  buyer_name: string
  buyer_email: string
  buyer_phone: string | null
  recipient_name: string | null
  status: 'active' | 'redeemed' | 'cancelled' | 'refunded'
  created_at: string
  redeemed_at: string | null
  notes: string | null
}

const STATUS_LABEL: Record<Voucher['status'], string> = {
  active: 'Aktiv',
  redeemed: 'Eingelöst',
  cancelled: 'Storniert',
  refunded: 'Erstattet',
}
const STATUS_CLASS: Record<Voucher['status'], string> = {
  active: 'bg-green-100 text-green-800',
  redeemed: 'bg-gray-200 text-gray-700',
  cancelled: 'bg-red-100 text-red-800',
  refunded: 'bg-orange-100 text-orange-800',
}

export default function GutscheinePage() {
  const supabase = createClient()
  const [vouchers, setVouchers] = useState<Voucher[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | Voucher['status']>('all')

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function load() {
    const { data, error } = await supabase.from('vouchers').select('*').order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setVouchers((data as Voucher[]) || [])
    setLoading(false)
  }

  async function update(id: number, patch: Partial<Voucher>) {
    const { error } = await supabase.from('vouchers').update(patch).eq('id', id)
    if (error) {
      alert(`Fehler: ${error.message}`)
      return
    }
    setVouchers((list) => list.map((v) => (v.id === id ? { ...v, ...patch } : v)))
  }

  const setStatus = (v: Voucher, status: Voucher['status']) =>
    update(v.id, { status, redeemed_at: status === 'redeemed' ? new Date().toISOString() : null })

  async function remove(v: Voucher) {
    if (!window.confirm(`Gutschein ${v.code} endgültig löschen? Das kann nicht rückgängig gemacht werden.`)) return
    const { error } = await supabase.from('vouchers').delete().eq('id', v.id)
    if (error) {
      alert(`Fehler: ${error.message}`)
      return
    }
    setVouchers((list) => list.filter((x) => x.id !== v.id))
  }

  const editNote = (v: Voucher) => {
    const next = window.prompt('Notiz zum Gutschein', v.notes ?? '')
    if (next !== null) update(v.id, { notes: next.trim() || null })
  }

  async function exportPdf() {
    const total = filtered.reduce((t, v) => t + Number(v.amount_chf), 0)
    const bytes = await tableReportPdf({
      title: 'Gutscheine',
      subtitle: `${filtered.length} Einträge`,
      columns: [
        { header: 'Nummer', width: 12 },
        { header: 'Gekauft', width: 9 },
        { header: 'Betrag CHF', width: 9, align: 'right' },
        { header: 'Käufer/in', width: 18 },
        { header: 'E-Mail', width: 22 },
        { header: 'Für', width: 14 },
        { header: 'Status', width: 9 },
      ],
      rows: filtered.map((v) => [
        v.code,
        format(new Date(v.created_at), 'dd.MM.yyyy'),
        Number(v.amount_chf).toFixed(2),
        v.buyer_name,
        v.buyer_email,
        v.recipient_name ?? '',
        STATUS_LABEL[v.status],
      ]),
      summary: [`Summe: ${total.toFixed(2)} CHF`, `Davon aktiv (offen): ${filtered.filter((v) => v.status === 'active').reduce((t, v) => t + Number(v.amount_chf), 0).toFixed(2)} CHF`],
    })
    downloadPdf(bytes, `SanaBalance-Gutscheine-${format(new Date(), 'yyyy-MM-dd')}.pdf`)
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return vouchers.filter((v) => {
      if (filter !== 'all' && v.status !== filter) return false
      if (!q) return true
      return [v.code, v.buyer_name, v.buyer_email, v.recipient_name ?? '', v.service_name]
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [vouchers, query, filter])

  const activeTotal = vouchers.filter((v) => v.status === 'active').reduce((sum, v) => sum + Number(v.amount_chf), 0)

  return (
    <div className="min-h-screen p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <BackButton href="/dashboard" />
        <div className="mb-8">
          <button
            onClick={exportPdf}
            className="float-right inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-100 hover:bg-gray-50"
          >
            <FileDown className="h-4 w-4" /> Liste als PDF
          </button>
          <h1 className="text-4xl font-serif font-bold text-amber-900 dark:text-amber-50 mb-2 flex items-center gap-3">
            <Gift className="h-8 w-8" /> Gutscheine
          </h1>
          <p className="text-gray-700 dark:text-amber-100">
            Online gekaufte Gutscheine · offen: {vouchers.filter((v) => v.status === 'active').length} (
            {activeTotal.toFixed(2)} CHF)
          </p>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[220px] relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Nummer, Name oder E-Mail suchen …"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {(['all', 'active', 'redeemed', 'cancelled', 'refunded'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      filter === f
                        ? 'bg-amber-600 text-white'
                        : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                    }`}
                  >
                    {f === 'all' ? 'Alle' : STATUS_LABEL[f]}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            Fehler beim Laden: {error}
          </div>
        )}

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    {['Nummer', 'Gekauft', 'Betrag', 'Käufer/in', 'Für', 'Status', 'Aktionen'].map((h) => (
                      <th key={h} className="text-left py-3 px-4 text-gray-800 dark:text-gray-100 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-gray-500">Laden...</td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-gray-500">Keine Gutscheine gefunden</td>
                    </tr>
                  ) : (
                    filtered.map((v) => (
                      <tr key={v.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 align-top">
                        <td className="py-3 px-4 font-mono font-semibold text-gray-800 dark:text-gray-100 whitespace-nowrap">
                          {v.code}
                        </td>
                        <td className="py-3 px-4 text-gray-800 dark:text-gray-100 whitespace-nowrap">
                          {format(new Date(v.created_at), 'dd.MM.yyyy', { locale: de })}
                          {v.redeemed_at && (
                            <p className="text-xs text-gray-500">eingelöst {format(new Date(v.redeemed_at), 'dd.MM.yyyy', { locale: de })}</p>
                          )}
                        </td>
                        <td className="py-3 px-4 font-semibold text-gray-800 dark:text-gray-100 whitespace-nowrap">
                          {Number(v.amount_chf).toFixed(2)} CHF
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-gray-800 dark:text-gray-100">{v.buyer_name}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{v.buyer_email}</p>
                          {v.buyer_phone && <p className="text-sm text-gray-600 dark:text-gray-400">{v.buyer_phone}</p>}
                        </td>
                        <td className="py-3 px-4 text-gray-800 dark:text-gray-100">
                          {v.recipient_name || <span className="text-gray-400">–</span>}
                          {v.notes && <p className="text-xs text-gray-500 mt-1">📝 {v.notes}</p>}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_CLASS[v.status]}`}>
                            {STATUS_LABEL[v.status]}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-3 text-sm">
                            {v.status === 'active' ? (
                              <button onClick={() => setStatus(v, 'redeemed')} className="text-amber-700 hover:text-amber-900 dark:text-amber-400">
                                Eingelöst
                              </button>
                            ) : (
                              <button onClick={() => setStatus(v, 'active')} className="text-amber-700 hover:text-amber-900 dark:text-amber-400">
                                Wieder aktiv
                              </button>
                            )}
                            <button onClick={() => editNote(v)} className="text-gray-600 hover:text-gray-900 dark:text-gray-300">
                              Notiz
                            </button>
                            {v.status !== 'cancelled' && v.status !== 'refunded' && (
                              <button
                                onClick={() => window.confirm(`Gutschein ${v.code} stornieren?`) && setStatus(v, 'cancelled')}
                                className="text-red-600 hover:text-red-800"
                              >
                                Stornieren
                              </button>
                            )}
                            <button onClick={() => remove(v)} className="text-red-600 hover:text-red-800">
                              Löschen
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
