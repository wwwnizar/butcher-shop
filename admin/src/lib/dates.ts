const format = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/Paris',
})

/** The shop's time, wherever the browser is. */
export function formatDateTime(date: string) {
  return format.format(new Date(date))
}
