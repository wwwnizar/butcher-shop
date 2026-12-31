import { AppError } from '../errors.ts'
import { isDuplicate } from '../repositories/constraint-errors.ts'
import * as settings from '../repositories/settings.repository.ts'
import { cleanName } from './names.ts'
import { parseShopPhone } from './phone.ts'

/** What the store shows to everyone, and the admin's settings page. */
export async function getStoreInfo() {
  const [info, areas] = await Promise.all([settings.readSettings(), settings.listAreas()])
  return { ...info, areas }
}

export async function changeSettings(input: {
  deliveryFeePiasters: number
  contactPhone: string
  ordersOpen: boolean
}) {
  if (input.deliveryFeePiasters < 0) {
    throw new AppError('INVALID_REQUEST', 'Les frais de livraison ne peuvent pas être négatifs.')
  }
  const contactPhone = parseShopPhone(input.contactPhone)
  if (input.ordersOpen && (await settings.listAreas()).length === 0) {
    throw new AppError('INVALID_REQUEST', 'Ajoutez au moins une zone de livraison avant d’ouvrir les commandes.')
  }
  await settings.saveSettings({ ...input, contactPhone })
  return getStoreInfo()
}

export async function addArea(input: string) {
  const name = cleanName(input)
  try {
    return await settings.createArea(name)
  } catch (error) {
    if (isDuplicate(error)) throw new AppError('ALREADY_EXISTS', `La zone « ${name} » existe déjà.`)
    throw error
  }
}

export async function removeArea(id: number) {
  const [{ ordersOpen }, areas] = await Promise.all([settings.readSettings(), settings.listAreas()])
  if (ordersOpen && areas.length === 1 && areas[0]?.id === id) {
    throw new AppError('IN_USE', 'C’est la dernière zone de livraison. Ajoutez-en une autre ou fermez d’abord les commandes.')
  }
  if ((await settings.deleteArea(id)) === 0) {
    throw new AppError('NOT_FOUND', 'Cette zone n’existe pas.')
  }
}
