'use client'

import { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent, Button } from '@sana-balance/ui'
import { Search, Filter, Calendar, FileDown } from 'lucide-react'
import { tableReportPdf, appointmentPdf, downloadPdf, type AppointmentDoc } from '@/lib/pdf-reports'
import { BackButton } from '@/components/back-button'
import { createClient } from '@/lib/supabase/client'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'

interface Appointment {
  id: string
  created_at: string
  status: string
  notes: string | null
  client_id: string | null
  service_id: number
  availability_id: number
  guest_first_name: string | null
  guest_last_name: string | null
  guest_email: string | null
  guest_phone: string | null
  payment_method?: string | null
  payment_status?: string | null
  profiles: {
    first_name: string
    last_name: string
    phone: string | null
  } | null
  services: {
    name_de: string
    duration_minutes: number
    price_eur: number
  }
  availability: {
    start_time: string
    end_time: string
  }
}

export default function AppointmentsPage() {
  const [filter, setFilter] = useState('all')
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [services, setServices] = useState<any[]>([])
  const [availableSlots, setAvailableSlots] = useState<any[]>([])
  const [formData, setFormData] = useState({
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    serviceId: '',
    availabilityId: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    notes: '',
  })

  const supabase = createClient()

  useEffect(() => {
    fetchAppointments()
    fetchServices()
  }, [])

  useEffect(() => {
    if (formData.date) {
      fetchAvailableSlots(formData.date)
    }
  }, [formData.date])

  async function fetchAppointments() {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          profiles:client_id (
            first_name,
            last_name,
            phone
          ),
          services:service_id (
            name_de,
            duration_minutes,
            price_eur
          ),
          availability:availability_id (
            start_time,
            end_time
          )
        `)
        .order('created_at', { ascending: false })

      if (error) throw error
      setAppointments(data || [])
    } catch (error) {
      console.error('Error fetching appointments:', error)
    } finally {
      setLoading(false)
    }
  }

  async function fetchServices() {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('name_de')

      if (error) throw error
      setServices(data || [])
    } catch (error) {
      console.error('Error fetching services:', error)
    }
  }

  async function fetchAvailableSlots(date: string) {
    try {
      const startOfDay = new Date(date)
      startOfDay.setHours(0, 0, 0, 0)
      const endOfDay = new Date(date)
      endOfDay.setHours(23, 59, 59, 999)

      const { data, error } = await supabase
        .from('availability')
        .select('*')
        .gte('start_time', startOfDay.toISOString())
        .lte('start_time', endOfDay.toISOString())
        .eq('is_booked', false)
        .order('start_time')

      if (error) throw error
      setAvailableSlots(data || [])
    } catch (error) {
      console.error('Error fetching available slots:', error)
    }
  }

  async function handleCreateAppointment(e: React.FormEvent) {
    e.preventDefault()

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        alert('Sie müssen angemeldet sein, um einen Termin zu erstellen')
        return
      }

      console.log('Creating appointment with data:', {
        client_id: user.id,
        service_id: parseInt(formData.serviceId),
        availability_id: parseInt(formData.availabilityId),
        status: 'confirmed',
        notes: formData.notes || null,
      })

      const { data, error } = await supabase
        .from('appointments')
        .insert({
          client_id: user.id,
          service_id: parseInt(formData.serviceId),
          availability_id: parseInt(formData.availabilityId),
          status: 'confirmed',
          notes: formData.notes || null,
        })
        .select()

      console.log('Insert result:', { data, error })

      if (error) {
        console.error('Detailed error:', JSON.stringify(error, null, 2))
        throw error
      }

      // Mark slot as booked
      await supabase
        .from('availability')
        .update({ is_booked: true })
        .eq('id', parseInt(formData.availabilityId))

      await fetchAppointments()
      setIsModalOpen(false)
      setFormData({
        clientName: '',
        clientEmail: '',
        clientPhone: '',
        serviceId: '',
        availabilityId: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        notes: '',
      })
    } catch (error: any) {
      console.error('Error creating appointment:', error)
      const errorMsg = error?.message || error?.hint || error?.details || JSON.stringify(error)
      alert(`Fehler beim Erstellen des Termins: ${errorMsg}`)
    }
  }

  async function handleStatusChange(appointmentId: string, newStatus: string) {
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status: newStatus })
        .eq('id', appointmentId)

      if (error) throw error
      
      // Refresh appointments
      await fetchAppointments()
    } catch (error) {
      console.error('Error updating appointment:', error)
      alert('Fehler beim Aktualisieren des Termins')
    }
  }

  async function handleDelete(appointmentId: string) {
    if (!confirm('Möchten Sie diesen Termin wirklich löschen? Der Zeitslot wird wieder frei.')) return

    try {
      const { data: removed, error } = await supabase
        .from('appointments')
        .delete()
        .eq('id', appointmentId)
        .select('availability_id')

      if (error) throw error

      // Free the time slot again so it can be booked.
      for (const row of removed ?? []) {
        if (row.availability_id) await supabase.from('availability').update({ is_booked: false }).eq('id', row.availability_id)
      }
      
      // Refresh appointments
      await fetchAppointments()
    } catch (error) {
      console.error('Error deleting appointment:', error)
      alert('Fehler beim Löschen des Termins')
    }
  }

  const getClientName = (apt: Appointment) => {
    if (apt.profiles) return `${apt.profiles.first_name ?? ''} ${apt.profiles.last_name ?? ''}`.trim()
    return `${apt.guest_first_name ?? ''} ${apt.guest_last_name ?? ''}`.trim() || 'Gast'
  }
  const getClientPhone = (apt: Appointment) => apt.profiles?.phone ?? apt.guest_phone ?? null

  const filteredAppointments = appointments.filter((apt) => {
    const matchesFilter = filter === 'all' || apt.status === filter
    const name = getClientName(apt)
    const matchesSearch = searchQuery === '' || 
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.services.name_de.toLowerCase().includes(searchQuery.toLowerCase())
    
    return matchesFilter && matchesSearch
  })

  const statusText = (apt: Appointment) =>
    apt.status === 'confirmed' ? 'Bestätigt' : apt.status === 'cancelled' ? 'Storniert' : apt.status === 'completed' ? 'Abgeschlossen' : 'Ausstehend'
  const paymentText = (apt: Appointment) =>
    apt.payment_method === 'online'
      ? apt.payment_status === 'paid'
        ? 'Online bezahlt'
        : 'Wartet auf Zahlung'
      : 'Vor Ort'
  const aptDate = (apt: Appointment) => format(new Date(apt.availability.start_time), 'dd.MM.yyyy', { locale: de })
  const aptTime = (apt: Appointment) =>
    `${format(new Date(apt.availability.start_time), 'HH:mm')} - ${format(new Date(apt.availability.end_time), 'HH:mm')}`

  async function exportListPdf() {
    const list = [...filteredAppointments].sort(
      (a, b) => new Date(a.availability.start_time).getTime() - new Date(b.availability.start_time).getTime(),
    )
    const active = list.filter((a) => a.status !== 'cancelled')
    const paidOnline = active.filter((a) => a.payment_method === 'online' && a.payment_status === 'paid')
    const onsite = active.filter((a) => a.payment_method !== 'online')
    const sum = (arr: Appointment[]) => arr.reduce((t, a) => t + Number(a.services.price_eur || 0), 0)
    const bytes = await tableReportPdf({
      title: 'Termine und Zahlungen',
      subtitle: `${list.length} Einträge${filter !== 'all' ? ` · Filter: ${filter}` : ''}${searchQuery ? ` · Suche: ${searchQuery}` : ''}`,
      columns: [
        { header: 'Datum', width: 9 },
        { header: 'Zeit', width: 11 },
        { header: 'Kunde/in', width: 16 },
        { header: 'Telefon', width: 11 },
        { header: 'Leistung', width: 22 },
        { header: 'Preis CHF', width: 8, align: 'right' },
        { header: 'Status', width: 10 },
        { header: 'Zahlung', width: 13 },
      ],
      rows: list.map((a) => [
        aptDate(a),
        aptTime(a),
        getClientName(a),
        getClientPhone(a) ?? '',
        a.services.name_de,
        String(a.services.price_eur),
        statusText(a),
        paymentText(a),
      ]),
      summary: [
        `Online bezahlt: ${paidOnline.length} Termine · ${sum(paidOnline).toFixed(2)} CHF`,
        `Vor Ort zu zahlen: ${onsite.length} Termine · ${sum(onsite).toFixed(2)} CHF`,
        `Storniert (nicht gezählt): ${list.length - active.length}`,
      ],
    })
    downloadPdf(bytes, `SanaBalance-Termine-${format(new Date(), 'yyyy-MM-dd')}.pdf`)
  }

  async function exportAppointmentPdf(apt: Appointment) {
    const doc: AppointmentDoc = {
      service: apt.services.name_de,
      duration: apt.services.duration_minutes,
      price: apt.services.price_eur,
      date: aptDate(apt),
      time: aptTime(apt),
      client: getClientName(apt),
      email: apt.guest_email ?? '',
      phone: getClientPhone(apt) ?? '',
      payment: paymentText(apt),
      status: statusText(apt),
      notes: apt.notes ?? '',
      id: apt.id,
    }
    downloadPdf(await appointmentPdf(doc), `SanaBalance-Termin-${doc.date}-${getClientName(apt).replace(/\s+/g, '_')}.pdf`)
  }

  return (
    <div className="min-h-screen p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <BackButton href="/dashboard" />
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-serif font-bold text-amber-900 dark:text-amber-50 mb-2">
              Termine
            </h1>
            <p className="text-gray-700 dark:text-amber-100">Verwaltung aller Buchungen</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={exportListPdf} variant="outline">
              <FileDown className="h-4 w-4 mr-2" />
              Liste als PDF
            </Button>
            <Button onClick={() => setIsModalOpen(true)}>
              <Calendar className="h-4 w-4 mr-2" />
              Neuer Termin
            </Button>
          </div>
        </div>

        {/* Add Appointment Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-2xl bg-white dark:bg-gray-800 shadow-2xl">
              <CardHeader className="bg-gradient-to-r from-[#6B5744] to-[#8B7355] text-white">
                <CardTitle className="text-white">Neuer Termin</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={handleCreateAppointment} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-800 dark:text-gray-100 mb-2">
                        Datum
                      </label>
                      <input
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-800 dark:text-gray-100 mb-2">
                        Service
                      </label>
                      <select
                        value={formData.serviceId}
                        onChange={(e) => setFormData({ ...formData, serviceId: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        required
                      >
                        <option value="">Service auswählen</option>
                        {services.map((service) => (
                          <option key={service.id} value={service.id}>
                            {service.name_de} ({service.duration_minutes} Min, {service.price_eur} CHF)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-800 dark:text-gray-100 mb-2">
                      Verfügbare Zeitslots
                    </label>
                    <select
                      value={formData.availabilityId}
                      onChange={(e) => setFormData({ ...formData, availabilityId: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                      required
                    >
                      <option value="">Zeitslot auswählen</option>
                      {availableSlots.map((slot) => {
                        const start = new Date(slot.start_time)
                        const end = new Date(slot.end_time)
                        return (
                          <option key={slot.id} value={slot.id}>
                            {format(start, 'HH:mm')} - {format(end, 'HH:mm')}
                          </option>
                        )
                      })}
                    </select>
                    {availableSlots.length === 0 && formData.date && (
                      <p className="text-sm text-amber-600 mt-1">
                        Keine verfügbaren Zeitslots für dieses Datum. Bitte fügen Sie zuerst Zeitslots in der Verfügbarkeit hinzu.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-800 dark:text-gray-100 mb-2">
                      Notizen (optional)
                    </label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                      rows={3}
                      placeholder="Zusätzliche Informationen..."
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button type="submit" className="px-6 py-2 bg-[#C9A87C] hover:bg-[#B8976B] text-white">
                      Termin erstellen
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsModalOpen(false)}
                      className="px-6 py-2"
                    >
                      Abbrechen
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400" />
                  <input
                    type="text"
                    placeholder="Suchen..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    filter === 'all'
                      ? 'bg-amber-600 text-white'
                      : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                  }`}
                >
                  Alle
                </button>
                <button
                  onClick={() => setFilter('confirmed')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    filter === 'confirmed'
                      ? 'bg-amber-600 text-white'
                      : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                  }`}
                >
                  Bestätigt
                </button>
                <button
                  onClick={() => setFilter('pending')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    filter === 'pending'
                      ? 'bg-amber-600 text-white'
                      : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                  }`}
                >
                  Ausstehend
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Appointments Table */}
        <Card>
          <CardHeader>
            <CardTitle>Terminliste ({filteredAppointments.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-3 px-4 text-gray-800 dark:text-gray-100 font-semibold">
                      Datum
                    </th>
                    <th className="text-left py-3 px-4 text-gray-800 dark:text-gray-100 font-semibold">
                      Zeit
                    </th>
                    <th className="text-left py-3 px-4 text-gray-800 dark:text-gray-100 font-semibold">
                      Klient
                    </th>
                    <th className="text-left py-3 px-4 text-gray-800 dark:text-gray-100 font-semibold">
                      Service
                    </th>
                    <th className="text-left py-3 px-4 text-gray-800 dark:text-gray-100 font-semibold">
                      Preis
                    </th>
                    <th className="text-left py-3 px-4 text-gray-800 dark:text-gray-100 font-semibold">
                      Status
                    </th>
                    <th className="text-left py-3 px-4 text-gray-800 dark:text-gray-100 font-semibold">
                      Aktionen
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-gray-500">
                        Laden...
                      </td>
                    </tr>
                  ) : filteredAppointments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-gray-500">
                        Keine Termine gefunden
                      </td>
                    </tr>
                  ) : (
                    filteredAppointments.map((apt) => {
                      const startTime = new Date(apt.availability.start_time)
                      return (
                        <tr key={apt.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                          <td className="py-3 px-4 text-gray-800 dark:text-gray-100">
                            {format(startTime, 'dd.MM.yyyy', { locale: de })}
                          </td>
                          <td className="py-3 px-4 text-gray-800 dark:text-gray-100">
                            {format(startTime, 'HH:mm', { locale: de })} Uhr
                          </td>
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium text-gray-800 dark:text-gray-100">
                                {getClientName(apt)}
                                {!apt.profiles && (
                                  <span className="ml-2 text-xs px-2 py-0.5 rounded bg-blue-100 text-blue-800">Gast</span>
                                )}
                              </p>
                              {getClientPhone(apt) && (
                                <p className="text-sm text-gray-600 dark:text-gray-400">{getClientPhone(apt)}</p>
                              )}
                              {!apt.profiles && apt.guest_email && (
                                <p className="text-sm text-gray-600 dark:text-gray-400">{apt.guest_email}</p>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div>
                              <p className="text-gray-800 dark:text-gray-100">{apt.services.name_de}</p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">{apt.services.duration_minutes} Min</p>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-semibold text-gray-800 dark:text-gray-100">
                            {apt.services.price_eur} CHF
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-medium ${
                                apt.status === 'confirmed'
                                  ? 'bg-green-100 text-green-800'
                                  : apt.status === 'cancelled'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}
                            >
                              {apt.status === 'confirmed' ? 'Bestätigt' : apt.status === 'cancelled' ? 'Storniert' : 'Ausstehend'}
                            </span>
                            {apt.payment_method === 'online' && (
                              <span
                                className={`ml-2 px-2 py-0.5 rounded text-xs font-medium ${
                                  apt.payment_status === 'paid'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-orange-100 text-orange-800'
                                }`}
                              >
                                {apt.payment_status === 'paid' ? 'Online bezahlt' : 'Wartet auf Zahlung'}
                              </span>
                            )}
                            {apt.payment_method !== 'online' && (
                              <span className="ml-2 px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                                Vor Ort
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex flex-wrap gap-2">
                              <button 
                                onClick={() => handleStatusChange(apt.id, apt.status === 'confirmed' ? 'cancelled' : 'confirmed')}
                                className="text-amber-700 hover:text-amber-900 dark:text-amber-400 dark:hover:text-amber-300 text-sm min-w-[90px] truncate"
                              >
                                {apt.status === 'confirmed' ? 'Stornieren' : 'Bestätigen'}
                              </button>
                              <button
                                onClick={() => exportAppointmentPdf(apt)}
                                className="text-gray-700 hover:text-gray-900 dark:text-gray-300 text-sm"
                              >
                                PDF
                              </button>
                              <button 
                                onClick={() => handleDelete(apt.id)}
                                className="text-red-600 hover:text-red-800 text-sm min-w-[70px] truncate"
                              >
                                Löschen
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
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
