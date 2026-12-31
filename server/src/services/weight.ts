import { AppError } from '../errors.ts'

/** Customers order from 250 g, in steps of 250 g. */
export const ORDER_STEP_GRAMS = 250

export function checkOrderWeight(grams: number) {
  if (grams <= 0 || grams % ORDER_STEP_GRAMS !== 0) {
    throw new AppError('INVALID_REQUEST', 'Le poids doit être de 250 g ou un multiple de 250 g.')
  }
}

/** What a customer can order of a stock. */
export function toOrderableGrams(stockGrams: number) {
  return stockGrams - (stockGrams % ORDER_STEP_GRAMS)
}

/** To the nearest cent. */
export function priceOf(grams: number, pricePerKgPiasters: number) {
  return Math.round((grams * pricePerKgPiasters) / 1000)
}

/** 1250 becomes "1,25 kg". */
export function formatKilos(grams: number) {
  return `${String(grams / 1000).replace('.', ',')} kg`
}
