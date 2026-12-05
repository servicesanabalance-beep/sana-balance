'use client'

import { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '@sana-balance/ui'
import { Plus, Edit, Trash2, ImagePlus, X } from 'lucide-react'
import { BackButton } from '@/components/back-button'
import { createClient } from '@/lib/supabase/client'

const IMAGE_BUCKET = 'service-images'
const MAX_IMAGE_SIDE = 1600

/** Downscale + convert to WebP in the browser so uploads stay small (~50-200 KB). Falls back to JPEG. */
async function compressImage(file: File): Promise<{ blob: Blob; ext: 'webp' | 'jpg'; type: string }> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const toBlob = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82))

  const webp = await toBlob('image/webp')
  if (webp && webp.type === 'image/webp') return { blob: webp, ext: 'webp', type: 'image/webp' }
  const jpeg = await toBlob('image/jpeg')
  if (!jpeg) throw new Error('Bild konnte nicht verarbeitet werden')
  return { blob: jpeg, ext: 'jpg', type: 'image/jpeg' }
}

export default function ServicesPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingService, setEditingService] = useState<any>(null)
  const [services, setServices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    duration: 60,
    price: 120,
    is_active: true,
    image_url: '' as string,
  })
  const [uploading, setUploading] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    fetchServices()
  }, [])

  async function fetchServices() {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('id', { ascending: false })

      if (error) {
        console.error('Supabase error:', error)
        throw error
      }
      
      console.log('Fetched services:', data)
      setServices(data || [])
    } catch (error: any) {
      console.error('Error fetching services:', error)
      alert(`Fehler beim Laden der Services: ${error?.message || 'Unbekannter Fehler'}`)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    
    try {
      const serviceData = {
        name_de: formData.name,
        description_de: formData.description,
        duration_minutes: formData.duration,
        price_eur: formData.price,
        is_active: formData.is_active,
        image_url: formData.image_url || null,
      }

      console.log('Saving service data:', serviceData)

      if (editingService) {
        // Update existing service
        console.log('Updating service ID:', editingService.id)
        const { data, error } = await supabase
          .from('services')
          .update(serviceData)
          .eq('id', editingService.id)
          .select()

        console.log('Update result:', { data, error })
        if (error) {
          console.error('Update error details:', JSON.stringify(error, null, 2))
          throw error
        }
      } else {
        // Create new service
        console.log('Creating new service')
        const { data, error } = await supabase
          .from('services')
          .insert(serviceData)
          .select()

        console.log('Insert result:', { data, error })
        if (error) {
          console.error('Insert error details:', JSON.stringify(error, null, 2))
          throw error
        }
      }

      // Refresh services list
      await fetchServices()
      
      // Close modal and reset form
      setIsModalOpen(false)
      setEditingService(null)
      setFormData({
        name: '',
        description: '',
        duration: 60,
        price: 120,
        is_active: true,
        image_url: '',
      })
    } catch (error: any) {
      console.error('Error saving service:', error)
      const errorMsg = error?.message || error?.hint || error?.details || JSON.stringify(error)
      alert(`Fehler beim Speichern des Services: ${errorMsg}`)
    }
  }

  async function handleDelete(id: string) {
    try {
      const { data: apts } = await supabase.from('appointments').select('id, availability_id').eq('service_id', id)
      const count = apts?.length ?? 0
      const msg = count
        ? `Diesen Service wirklich endgültig löschen?\n\nDabei werden auch ${count} zugehörige Termin(e) gelöscht (Zeitslots werden wieder frei). Das kann nicht rückgängig gemacht werden.`
        : 'Diesen Service wirklich endgültig löschen?'
      if (!confirm(msg)) return

      if (count) {
        const { error: aptError } = await supabase.from('appointments').delete().eq('service_id', id)
        if (aptError) throw aptError
        const slotIds = (apts ?? []).map((a: any) => a.availability_id).filter(Boolean)
        if (slotIds.length) await supabase.from('availability').update({ is_booked: false }).in('id', slotIds)
      }

      const { error } = await supabase.from('services').delete().eq('id', id)
      if (error) throw error
      await fetchServices()
    } catch (error: any) {
      console.error('Error deleting service:', error)
      alert(`Fehler beim Löschen des Services${error?.message ? `: ${error.message}` : ''}`)
    }
  }

  function closeModal() {
    setIsModalOpen(false)
    setEditingService(null)
  }

  useEffect(() => {
    if (!isModalOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal()
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [isModalOpen])

  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      alert('Bitte wählen Sie eine Bilddatei (JPG, PNG, WebP).')
      return
    }
    setUploading(true)
    try {
      const { blob, ext, type } = await compressImage(file)
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
      const { error } = await supabase.storage
        .from(IMAGE_BUCKET)
        .upload(path, blob, { contentType: type, cacheControl: '31536000' })
      if (error) throw error
      const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path)
      setFormData((f) => ({ ...f, image_url: data.publicUrl }))
    } catch (error: any) {
      console.error('Upload error:', error)
      alert(`Fehler beim Hochladen des Bildes: ${error?.message || 'Unbekannter Fehler'}`)
    } finally {
      setUploading(false)
    }
  }

  function openEditModal(service: any) {
    setEditingService(service)
    setFormData({
      name: service.name_de,
      description: service.description_de,
      duration: service.duration_minutes,
      price: service.price_eur,
      is_active: service.is_active,
      image_url: service.image_url ?? '',
    })
    setIsModalOpen(true)
  }

  function openNewModal() {
    setEditingService(null)
    setFormData({
      name: '',
      description: '',
      duration: 60,
      price: 120,
      is_active: true,
      image_url: '',
    })
    setIsModalOpen(true)
  }

  return (
    <div className="min-h-screen p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <BackButton href="/dashboard" />
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-serif font-bold text-amber-900 dark:text-amber-50 mb-2">
              Services
            </h1>
            <p className="text-gray-700 dark:text-amber-100">Verwaltung Ihrer Massage-Angebote</p>
          </div>
          <Button onClick={openNewModal}>
            <Plus className="h-4 w-4 mr-2" />
            Neuer Service
          </Button>
        </div>

        {/* Services Grid */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400">Laden...</p>
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400">Keine Services vorhanden. Erstellen Sie einen neuen Service.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services.map((service) => (
              <Card key={service.id} className="bg-gradient-to-br from-[#6B5744] to-[#8B7355] border-none overflow-hidden">
                {service.image_url && (
                  <img src={service.image_url} alt={service.name_de} className="h-40 w-full object-cover" />
                )}
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-white">{service.name_de}</CardTitle>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-sm text-white/80">
                          {service.duration_minutes} Minuten
                        </span>
                        <span className="text-lg font-serif font-semibold text-white">
                          {service.price_eur} CHF
                        </span>
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        service.is_active
                          ? 'bg-green-500/20 text-green-200 border border-green-400/30'
                          : 'bg-gray-500/20 text-gray-200 border border-gray-400/30'
                      }`}
                    >
                      {service.is_active ? 'Aktiv' : 'Inaktiv'}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-white/90 mb-4">{service.description_de}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditModal(service)}
                      className="flex-1 min-w-[120px] bg-[#C9A87C] hover:bg-[#B8976B] text-white border-none px-4 py-2 flex items-center justify-center gap-2"
                    >
                      <Edit className="h-4 w-4" />
                      <span>Bearbeiten</span>
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleDelete(service.id)}
                      className="flex-1 min-w-[120px] bg-red-600/80 hover:bg-red-700 text-white border-none px-4 py-2 flex items-center justify-center gap-2"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Löschen</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Add/Edit Modal */}
        {isModalOpen && (
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeModal()
            }}
          >
            <Card className="w-full max-w-2xl max-h-[92dvh] flex flex-col overflow-hidden bg-white dark:bg-gray-800 shadow-2xl">
              <CardHeader className="shrink-0 bg-gradient-to-r from-[#6B5744] to-[#8B7355] text-white">
                <div className="flex items-center justify-between gap-4">
                  <CardTitle className="text-white">
                    {editingService ? 'Service bearbeiten' : 'Neuer Service'}
                  </CardTitle>
                  <button
                    type="button"
                    onClick={closeModal}
                    aria-label="Schliessen"
                    className="shrink-0 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </CardHeader>
              <CardContent className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-800 dark:text-gray-100 mb-2">
                      Name
                    </label>
                    <Input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="z.B. Klassische Massage"
                      className="bg-white dark:bg-gray-700"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-800 dark:text-gray-100 mb-2">
                      Beschreibung
                    </label>
                    <textarea
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                      rows={4}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Beschreiben Sie den Service..."
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-800 dark:text-gray-100 mb-2">
                        Dauer (Minuten)
                      </label>
                      <Input
                        type="number"
                        value={formData.duration}
                        onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                        placeholder="60"
                        className="bg-white dark:bg-gray-700"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-800 dark:text-gray-100 mb-2">
                        Preis (CHF)
                      </label>
                      <Input
                        type="number"
                        step="0.01"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                        placeholder="120"
                        className="bg-white dark:bg-gray-700"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-800 dark:text-gray-100 mb-2">
                      Bild (optional)
                    </label>
                    {formData.image_url ? (
                      <div className="relative w-full max-w-xs">
                        <img
                          src={formData.image_url}
                          alt="Vorschau"
                          className="h-40 w-full rounded-lg object-cover border border-gray-300"
                        />
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, image_url: '' })}
                          className="absolute top-2 right-2 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80"
                          aria-label="Bild entfernen"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex h-32 w-full max-w-xs cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-amber-500">
                        <ImagePlus className="h-6 w-6" />
                        <span className="text-sm">{uploading ? 'Wird hochgeladen …' : 'Bild auswählen'}</span>
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} disabled={uploading} />
                      </label>
                    )}
                    <p className="mt-1 text-xs text-gray-500">Ohne Bild wird ein Standardbild verwendet.</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="isActive"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500"
                    />
                    <label htmlFor="isActive" className="text-sm text-gray-800 dark:text-gray-100">
                      Service ist aktiv
                    </label>
                  </div>

                  <div className="sticky bottom-0 -mx-4 sm:-mx-6 -mb-4 sm:-mb-6 flex flex-wrap gap-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 sm:px-6 py-4">
                    <Button 
                      type="submit" 
                      className="px-6 py-2 bg-[#C9A87C] hover:bg-[#B8976B] text-white flex items-center justify-center gap-2"
                    >
                      Speichern
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="px-6 py-2 flex items-center justify-center gap-2"
                      onClick={closeModal}
                    >
                      Abbrechen
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
