import { redirect, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router'
import { toActionError } from '../../api/action-error.ts'
import { fetchUserOrLogIn } from '../../api/auth.ts'
import { ApiError } from '../../api/client.ts'
import { cancelOrder, checkPayment, fetchOrder, startPayment } from '../../api/orders.ts'

export async function orderLoader({ request, params }: LoaderFunctionArgs) {
  await fetchUserOrLogIn(request)
  // Back from Stripe: ask the server to look, in case Stripe has not told it yet.
  if (new URL(request.url).searchParams.has('paiement')) {
    await checkPayment(params.id ?? '').catch(() => undefined)
  }
  return { order: await fetchOrder(params.id ?? '', request.signal) }
}

export async function cancelOrderAction({ request, params }: ActionFunctionArgs) {
  const form = await request.formData()
  try {
    // Stripe's payment page, outside this site.
    if (form.get('intent') === 'pay') return redirect(await startPayment(params.id ?? ''))
    await cancelOrder(params.id ?? '')
    return { error: undefined }
  } catch (error) {
    // Without an error status the page loads again, and shows the status it has now.
    if (error instanceof ApiError && error.code === 'ORDER_CHANGED') return { error: error.message }
    return toActionError(error)
  }
}
