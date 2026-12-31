const format = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })

/** Takes cents: 45050 becomes "450,50 €". */
export function formatMoney(piasters: number) {
  return format.format(piasters / 100)
}
