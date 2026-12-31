import { AppError } from '../errors.ts'
import { isDuplicate } from '../repositories/constraint-errors.ts'
import * as orders from '../repositories/orders.repository.ts'
import type { OrderStatus } from '../repositories/orders.repository.ts'
import { findProduct } from '../repositories/products.repository.ts'
import { findArea, readSettings } from '../repositories/settings.repository.ts'
import { addStock, deductStock, recordMovement } from '../repositories/stock.repository.ts'
import { runInTransaction, type Transaction } from '../repositories/transaction.ts'
import { canPayOnline, settlePayment } from './payments.service.ts'
import { parseMobile } from './phone.ts'
import { checkOrderWeight, priceOf } from './weight.ts'

const PAGE_SIZE = 20
/** The most that the database can store in one amount. */
const MAX_TOTAL_PIASTERS = 2_147_483_647

/** The status each one follows. Cancelling has rules of its own. */
const PREVIOUS_STATUS = {
  preparing: 'new',
  out_for_delivery: 'preparing',
  delivered: 'out_for_delivery',
} as const satisfies Partial<Record<OrderStatus, OrderStatus>>

export type NextStatus = keyof typeof PREVIOUS_STATUS

type Order = NonNullable<Awaited<ReturnType<typeof orders.findOrder>>>

export type OrderInput = {
  userId: number
  requestId: string
  items: { productId: number; weightGrams: number }[]
  contactPhone: string
  deliveryAreaId: number
  deliveryAddress: string
  notes?: string | undefined
}

/** Takes the stock and creates the order together, or does neither. */
export async function placeOrder(input: OrderInput) {
  const earlier = await findOwnRequest(input)
  if (earlier) return earlier

  const { deliveryFeePiasters, ordersOpen } = await readSettings()
  if (!ordersOpen || deliveryFeePiasters === null) {
    throw new AppError('ORDERS_CLOSED', 'Les commandes en ligne sont fermées pour le moment. Réessayez plus tard.')
  }
  const contactPhone = parseMobile(input.contactPhone)
  const deliveryAddress = input.deliveryAddress.trim()
  if (!deliveryAddress) throw new AppError('INVALID_REQUEST', 'Saisissez l’adresse de livraison.')
  const area = await findArea(input.deliveryAreaId)
  if (!area) throw new AppError('NOT_FOUND', 'Cette zone n’est plus desservie. Choisissez-en une autre.')
  const items = await priceItems(input.items)
  const totalPiasters = checkTotal(addUp(items) + deliveryFeePiasters)

  try {
    const id = await runInTransaction(async (tx) => {
      // First, so that the same request sent twice waits here, before it can touch the stock.
      const orderId = await orders.createOrder(
        {
          userId: input.userId,
          requestId: input.requestId,
          contactPhone,
          deliveryAreaName: area.name,
          deliveryAddress,
          notes: input.notes?.trim() || null,
          deliveryFeePiasters,
          totalPiasters,
        },
        tx,
      )
      await orders.addItems(items.map((item) => ({ ...item, orderId })), tx)
      for (const item of items) {
        const { productId, orderedWeightGrams } = item
        if (!(await deductStock(productId, orderedWeightGrams, tx))) throw outOfStock(item)
        await recordMovement(
          { productId, orderId, userId: input.userId, changeGrams: -orderedWeightGrams, reason: 'sale' },
          tx,
        )
      }
      return orderId
    })
    return await getOrder(id)
  } catch (error) {
    if (!isDuplicate(error)) throw error
    const same = await findOwnRequest(input)
    if (!same) throw new AppError('INVALID_REQUEST', 'Les données envoyées ne sont pas valides.')
    return same
  }
}

/** Another customer's order looks like one that does not exist. */
export async function getMyOrder(userId: number, id: number) {
  const order = await orders.findOrder({ id })
  if (order?.userId !== userId) throw noSuchOrder()
  return toOrderView(order)
}

export async function getOrder(id: number) {
  const order = await orders.findOrder({ id })
  if (!order) throw noSuchOrder()
  return toOrderView(order)
}

export async function listOrders(only: { userId?: number; status?: OrderStatus }, before?: number) {
  const found = await orders.listOrders(only, { limit: PAGE_SIZE + 1, before })
  const page = found.slice(0, PAGE_SIZE)
  return {
    orders: page.map(toOrderView),
    nextBefore: found.length > PAGE_SIZE ? (page.at(-1)?.id ?? null) : null,
  }
}

/** A customer can cancel an order of their own, until the shop starts on it. */
export function cancelMyOrder(userId: number, id: number) {
  return cancelOrder({ id, userId }, ['new'], userId)
}

export async function cancelAnyOrder(adminId: number, id: number) {
  await settlePayment(id)
  return cancelOrder({ id }, ['new', 'preparing', 'out_for_delivery'], adminId)
}

export async function moveOrder(id: number, to: NextStatus) {
  // Paid in cash at the door: the card payment page must not stay open.
  if (to === 'delivered') await settlePayment(id)
  await runInTransaction(async (tx) => {
    if (!(await orders.changeStatus({ id }, [PREVIOUS_STATUS[to]], to, tx))) throw await notNow({ id }, tx)
    if (to !== 'out_for_delivery') return
    const order = await orders.findOrder({ id }, tx)
    if (order?.items.some((item) => item.actualWeightGrams === null)) {
      throw new AppError('NOT_WEIGHED', 'Enregistrez d’abord le poids réel de tous les articles.')
    }
  })
  return getOrder(id)
}

/** The price follows the actual weight, and the stock gives or gets the difference. */
export async function recordActualWeight(input: {
  adminId: number
  orderId: number
  itemId: number
  weightGrams: number
}) {
  const { adminId, orderId, itemId, weightGrams } = input
  if (weightGrams <= 0) throw new AppError('INVALID_REQUEST', 'Le poids doit être supérieur à zéro.')
  await settlePayment(orderId)
  await runInTransaction(async (tx) => {
    // Changes nothing, but makes a cancellation at the same moment wait for its turn.
    const isPreparing = await orders.changeStatus({ id: orderId }, ['preparing'], 'preparing', tx)
    if (!isPreparing) throw await notNow({ id: orderId }, tx)
    const order = await orders.findOrder({ id: orderId }, tx)
    const item = order?.items.find(({ id }) => id === itemId)
    if (!order || !item) throw new AppError('NOT_FOUND', 'Cet article ne fait pas partie de la commande.')
    if (order.paidAt) {
      throw new AppError('ORDER_CHANGED', 'La commande est déjà payée en ligne : les poids ne peuvent plus changer.')
    }

    const { productId } = item
    const changeGrams = takenGrams(item) - weightGrams
    if (changeGrams < 0 && !(await deductStock(productId, -changeGrams, tx))) throw outOfStock(item)
    if (changeGrams > 0) await addStock(productId, changeGrams, tx)
    if (changeGrams !== 0) {
      await recordMovement(
        { productId, orderId, userId: adminId, changeGrams, reason: 'weight_adjustment' },
        tx,
      )
    }
    const lineTotalPiasters = priceOf(weightGrams, item.pricePerKgPiasters)
    const total = checkTotal(order.totalPiasters - item.lineTotalPiasters + lineTotalPiasters)
    await orders.saveTotal(orderId, total, tx)
    await orders.saveActualWeight(itemId, { actualWeightGrams: weightGrams, lineTotalPiasters }, tx)
  })
  return getOrder(orderId)
}

async function cancelOrder(only: { id: number; userId?: number }, from: OrderStatus[], byUserId: number) {
  await runInTransaction(async (tx) => {
    if (!(await orders.changeStatus(only, from, 'cancelled', tx))) throw await notNow(only, tx)
    const order = await orders.findOrder({ id: only.id }, tx)
    for (const item of order?.items ?? []) {
      const { productId } = item
      const changeGrams = takenGrams(item)
      await addStock(productId, changeGrams, tx)
      await recordMovement(
        { productId, orderId: only.id, userId: byUserId, changeGrams, reason: 'order_cancelled' },
        tx,
      )
    }
  })
  return getOrder(only.id)
}

/** Sorted by product, so two orders for the same products take them in the same order. */
async function priceItems(items: OrderInput['items']) {
  const ids = new Set(items.map(({ productId }) => productId))
  if (items.length === 0) throw new AppError('INVALID_REQUEST', 'Votre panier est vide.')
  if (ids.size !== items.length) throw new AppError('INVALID_REQUEST', 'Un produit figure deux fois dans la commande.')
  return Promise.all(
    items
      .toSorted((a, b) => a.productId - b.productId)
      .map(async ({ productId, weightGrams }) => {
        checkOrderWeight(weightGrams)
        const product = await findProduct(productId)
        if (!product?.isActive) {
          throw new AppError('OUT_OF_STOCK', 'Un produit de votre panier n’est plus disponible. Vérifiez votre panier.')
        }
        const { pricePerKgPiasters, category, variant } = product
        return {
          productId,
          categoryName: category.name,
          variantName: variant.name,
          pricePerKgPiasters,
          orderedWeightGrams: weightGrams,
          lineTotalPiasters: priceOf(weightGrams, pricePerKgPiasters),
        }
      }),
  )
}

/** The order that this request made before, if it did. */
async function findOwnRequest(input: OrderInput) {
  const order = await orders.findOrder({ requestId: input.requestId })
  if (order?.userId !== input.userId) return null
  // The customer never saw the answer, and changed something before trying again.
  if (!isSameOrder(order, input)) {
    throw new AppError(
      'ALREADY_EXISTS',
      `Votre première commande a bien été reçue sous le n° ${order.id}, avec les anciennes informations. Consultez-la dans « Mes commandes » avant de commander à nouveau.`,
    )
  }
  return toOrderView(order)
}

function isSameOrder(order: Order, input: OrderInput) {
  return (
    order.deliveryAddress === input.deliveryAddress.trim() &&
    order.contactPhone === parseMobile(input.contactPhone) &&
    (order.notes ?? '') === (input.notes?.trim() ?? '') &&
    order.items.length === input.items.length &&
    order.items.every((item) =>
      input.items.some(
        ({ productId, weightGrams }) =>
          productId === item.productId && weightGrams === item.orderedWeightGrams,
      ),
    )
  )
}

function checkTotal(piasters: number) {
  if (piasters > MAX_TOTAL_PIASTERS) {
    throw new AppError('INVALID_REQUEST', 'Le total de la commande dépasse la limite autorisée.')
  }
  return piasters
}

const addUp = (items: { lineTotalPiasters: number }[]) =>
  items.reduce((sum, item) => sum + item.lineTotalPiasters, 0)

/** What the order has taken from the stock so far. */
const takenGrams = (item: Order['items'][number]) => item.actualWeightGrams ?? item.orderedWeightGrams

function outOfStock(item: { categoryName: string; variantName: string }) {
  const name = `${item.categoryName} ${item.variantName}`
  return new AppError('OUT_OF_STOCK', `La quantité disponible de « ${name} » est insuffisante.`)
}

function noSuchOrder() {
  return new AppError('NOT_FOUND', 'Cette commande n’existe pas.')
}

/** Why an order could not be changed: there is none, or it is past that. */
async function notNow(only: { id: number; userId?: number }, tx: Transaction) {
  const order = await orders.findOrder({ id: only.id }, tx)
  if (!order || (only.userId !== undefined && order.userId !== only.userId)) return noSuchOrder()
  return new AppError('ORDER_CHANGED', 'L’état de la commande a changé et cette action n’est plus possible. Vérifiez son état actuel.')
}

function toOrderView(order: Order) {
  return {
    id: order.id,
    status: order.status,
    createdAt: order.createdAt,
    customerName: order.user?.name ?? '',
    contactPhone: order.contactPhone,
    deliveryAreaName: order.deliveryAreaName,
    deliveryAddress: order.deliveryAddress,
    notes: order.notes,
    deliveryFeePiasters: order.deliveryFeePiasters,
    totalPiasters: order.totalPiasters,
    /** Until everything is weighed the total is an estimate. */
    isTotalFinal: order.items.every((item) => item.actualWeightGrams !== null),
    paidAt: order.paidAt,
    canPayOnline: canPayOnline(order),
    items: order.items.map((item) => ({
      id: item.id,
      name: `${item.categoryName} ${item.variantName}`,
      pricePerKgPiasters: item.pricePerKgPiasters,
      orderedWeightGrams: item.orderedWeightGrams,
      actualWeightGrams: item.actualWeightGrams,
      lineTotalPiasters: item.lineTotalPiasters,
    })),
  }
}
