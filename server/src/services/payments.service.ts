import { AppError } from '../errors.ts'
import * as orders from '../repositories/orders.repository.ts'
import { gateway, type PaymentSession } from './payment-gateway.ts'

type Payable = {
  status: string
  paidAt: Date | null
  items: { actualWeightGrams: number | null }[]
}

/** A card payment is possible once everything is weighed, and until the order is delivered. */
export function canPayOnline(order: Payable) {
  return (
    gateway.isEnabled() &&
    order.paidAt === null &&
    (order.status === 'preparing' || order.status === 'out_for_delivery') &&
    order.items.every((item) => item.actualWeightGrams !== null)
  )
}

/** The address of Stripe's payment page for this order. */
export async function startPayment(userId: number, orderId: number) {
  await settlePayment(orderId)
  const order = await orders.findOrder({ id: orderId })
  if (order?.userId !== userId) throw new AppError('NOT_FOUND', 'Cette commande n’existe pas.')
  if (!canPayOnline(order)) throw cannotPay()

  const session = await gateway.createSession({ id: orderId, amountCents: order.totalPiasters })
  // The order may have changed while Stripe was answering.
  const isSaved = await orders.savePaymentSession(orderId, session.id, order.totalPiasters)
  if (!isSaved || !session.url) {
    await gateway.expireSession(session.id)
    throw cannotPay()
  }
  return session.url
}

/**
 * Records the payment if the customer made it, and otherwise closes the payment page, so
 * that nobody pays an amount that is about to change.
 */
export async function settlePayment(orderId: number) {
  const session = await openedSession(orderId)
  if (!session) return
  if (session.isPaid) await confirmPayment(session)
  else if (session.status === 'open') await gateway.expireSession(session.id)
}

/** For the customer coming back from Stripe, in case the webhook has not arrived. */
export async function checkPayment(userId: number, orderId: number) {
  const order = await orders.findOrder({ id: orderId })
  if (order?.userId !== userId) throw new AppError('NOT_FOUND', 'Cette commande n’existe pas.')
  const session = await openedSession(orderId)
  if (session?.isPaid) await confirmPayment(session)
}

export async function confirmPayment(session: PaymentSession) {
  if (!session.isPaid) return
  if (await orders.markPaid(session.orderId, session.amountCents)) return
  const order = await orders.findOrder({ id: session.orderId })
  // Stripe may announce the same payment twice.
  if (order?.paidAt && order.paymentSessionId === session.id) return
  console.error(`Payment ${session.id} does not match order ${session.orderId}: refund it in Stripe.`)
}

async function openedSession(orderId: number) {
  if (!gateway.isEnabled()) return null
  const order = await orders.findOrder({ id: orderId })
  if (!order?.paymentSessionId || order.paidAt) return null
  return gateway.findSession(order.paymentSessionId)
}

function cannotPay() {
  return new AppError('ORDER_CHANGED', 'Le paiement en ligne n’est pas possible pour cette commande actuellement.')
}
