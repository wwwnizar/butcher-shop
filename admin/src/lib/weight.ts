import { toCommaDecimal, toDotDecimal } from './numbers.ts'

const format = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 3 })
const formatWithSign = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 3,
  signDisplay: 'exceptZero',
})

/** 250 becomes "250 g" and 1250 becomes "1,25 kg". */
export function formatWeight(grams: number) {
  return withUnit(format, grams)
}

/** With a plus or a minus, for a difference. */
export function formatWeightChange(grams: number) {
  return withUnit(formatWithSign, grams)
}

/** A non-breaking space keeps the unit beside its number. */
function withUnit(number: Intl.NumberFormat, grams: number) {
  return Math.abs(grams) < 1000 ? `${number.format(grams)}\u00a0g` : `${number.format(grams / 1000)}\u00a0kg`
}

/** The form's text for a weight in kilos: 1250 becomes "1,25". */
export function toKilosText(grams: number) {
  return toCommaDecimal(String(grams / 1000))
}

/** Grams from a weight written in kilos, or null when it is not one. */
export function parseKilos(text: string) {
  const match = /^(\d{1,5})(?:\.(\d{1,3}))?$/.exec(toDotDecimal(text.trim()))
  if (!match) return null
  return Number(match[1]) * 1000 + Number((match[2] ?? '').padEnd(3, '0'))
}
