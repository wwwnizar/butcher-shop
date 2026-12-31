import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router'
import { formError, toActionError } from '../../api/action-error.ts'
import { addArea, fetchSettings, removeArea, saveSettings } from '../../api/settings.ts'
import { readText } from '../../lib/form.ts'
import { parseEuros } from '../../lib/money.ts'

export async function settingsLoader({ request }: LoaderFunctionArgs) {
  return { settings: await fetchSettings(request.signal) }
}

export async function settingsAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  const deliveryFeePiasters = parseEuros(readText(form, 'fee'))
  if (deliveryFeePiasters === null) return formError('Saisissez les frais de livraison en chiffres. Par exemple : 4,50, ou 0 si la livraison est gratuite.')
  try {
    await saveSettings({
      deliveryFeePiasters,
      contactPhone: readText(form, 'phone'),
      ordersOpen: form.has('ordersOpen'),
    })
    return { message: 'Les réglages ont été enregistrés.' }
  } catch (error) {
    return toActionError(error)
  }
}

export async function areasAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  try {
    if (request.method === 'DELETE') await removeArea(readText(form, 'id'))
    else await addArea(readText(form, 'name'))
    return { savedAt: Date.now() }
  } catch (error) {
    return toActionError(error)
  }
}
