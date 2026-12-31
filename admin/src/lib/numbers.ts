/** In France the decimal point is written as a comma. A dot is accepted too. */
export function toDotDecimal(text: string) {
  return text.replace(',', '.')
}

/** For the text of a field: 1.25 becomes "1,25". */
export function toCommaDecimal(text: string) {
  return text.replace('.', ',')
}
