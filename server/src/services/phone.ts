import { AppError } from '../errors.ts'

/** Drops the separators people type, and turns +33 or 0033 (also "+33 (0)") into the leading 0. */
function toNationalDigits(text: string) {
  return text.replace(/[\s\p{Cf}\p{Pd}().]/gu, '').replace(/^(\+|00)330?/, '0')
}

/** A French mobile number, always stored as 06xxxxxxxx or 07xxxxxxxx. */
export function parseMobile(text: string) {
  const digits = toNationalDigits(text)
  if (!/^0[67]\d{8}$/.test(digits)) {
    throw new AppError(
      'INVALID_REQUEST',
      'Saisissez un numéro de portable français : 10 chiffres commençant par 06 ou 07.',
    )
  }
  return digits
}

/** The shop's own number: any French number, mobile or landline. */
export function parseShopPhone(text: string) {
  const digits = toNationalDigits(text)
  if (!/^0[1-9]\d{8}$/.test(digits)) {
    throw new AppError(
      'INVALID_REQUEST',
      'Le numéro de la boutique doit être un numéro français à 10 chiffres, par exemple 01 23 45 67 89.',
    )
  }
  return digits
}
