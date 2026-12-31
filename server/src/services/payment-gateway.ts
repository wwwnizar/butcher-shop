import { Stripe } from 'stripe'

/** Stripe's side of a card payment. Kept apart so that the tests can stand in for it. */
export type PaymentSession = {
  id: string
  /** Null once it can no longer be paid. */
  url: string | null
  status: 'open' | 'complete' | 'expired'
  isPaid: boolean
  amountCents: number
  orderId: number
}

// A webhook carries the session without the details of an HTTP answer.
type StripeSession = Omit<Awaited<ReturnType<Stripe['checkout']['sessions']['retrieve']>>, 'lastResponse'>

const client = () => new Stripe(process.env.STRIPE_SECRET_KEY ?? '')

/** Stripe's types leave room for statuses added later: those count as closed. */
function toStatus(status: unknown): PaymentSession['status'] {
  if (status === 'open') return 'open'
  return status === 'complete' ? 'complete' : 'expired'
}

function toSession(session: StripeSession): PaymentSession {
  return {
    id: session.id,
    url: session.url,
    status: toStatus(session.status),
    isPaid: session.payment_status === 'paid',
    amountCents: session.amount_total ?? 0,
    orderId: Number(session.client_reference_id),
  }
}

export const gateway = {
  /** Without a key, the shop is paid in cash only. */
  isEnabled: () => Boolean(process.env.STRIPE_SECRET_KEY && process.env.STORE_URL),

  async createSession(order: { id: number; amountCents: number }) {
    const page = `${process.env.STORE_URL}/orders/${order.id}`
    return toSession(
      await client().checkout.sessions.create({
        mode: 'payment',
        locale: 'fr',
        // The shop is the seller. Stripe's Managed Payments, on by default on some accounts,
        // makes Stripe the seller and refuses a choice of payment methods.
        managed_payments: { enabled: false },
        // Cards, which includes Apple Pay and Google Pay.
        allowed_payment_method_types: ['card'],
        client_reference_id: String(order.id),
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: 'eur',
              unit_amount: order.amountCents,
              product_data: { name: `Commande n° ${order.id} - Kilo et Quart` },
            },
          },
        ],
        success_url: `${page}?paiement=retour`,
        cancel_url: page,
      }),
    )
  },

  async findSession(id: string) {
    return toSession(await client().checkout.sessions.retrieve(id))
  },

  async expireSession(id: string) {
    await client().checkout.sessions.expire(id)
  },

  /** The paid session in a webhook call, or null for other events. Throws if Stripe did not sign it. */
  readWebhook(body: Buffer, signature: string): PaymentSession | null {
    const secret = process.env.STRIPE_WEBHOOK_SECRET ?? ''
    const event = client().webhooks.constructEvent(body, signature, secret)
    return event.type === 'checkout.session.completed' ? toSession(event.data.object) : null
  },
}
