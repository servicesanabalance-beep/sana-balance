/** A "Gutschein" has no date: it is paid directly and the appointment is arranged afterwards. */
export function isVoucherService(service: { title?: string; name_de?: string } | null | undefined): boolean {
  const name = (service?.title ?? service?.name_de ?? '').toLowerCase()
  return name.includes('gutschein')
}
