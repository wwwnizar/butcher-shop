import { toCommaDecimal, toDotDecimal } from './numbers.ts'

const format = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })

/** 45050 (in cents) becomes "450,50 €". */
export function formatMoney(piasters: number) {
  return format.format(piasters / 100)
}

/** The form's text for an amount: 45050 becomes "450,50". */
export function toEurosText(piasters: number) {
  return toCommaDecimal(piasters % 100 ? (piasters / 100).toFixed(2) : String(piasters / 100))
}

/** Cents from a price written in euros, or null when it is not one. */
export function parseEuros(text: string) {
  const match = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(toDotDecimal(text.trim()))
  if (!match) return null
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'))
}
