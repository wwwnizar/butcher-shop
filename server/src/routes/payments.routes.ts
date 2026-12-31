import express, { Router } from 'express'
import { AppError } from '../errors.ts'
import { gateway } from '../services/payment-gateway.ts'
import { confirmPayment } from '../services/payments.service.ts'

/** Called by Stripe, without a login: the signature is the proof. */
export const paymentsRoutes = Router()

paymentsRoutes.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const body: unknown = req.body
  let session
  try {
    // Not the raw bytes if the request was not sent as JSON.
    if (!Buffer.isBuffer(body)) throw new TypeError('No body to check')
    session = gateway.readWebhook(body, req.get('stripe-signature') ?? '')
  } catch {
    throw new AppError('INVALID_REQUEST', 'Signature de paiement non valide.')
  }
  if (session) await confirmPayment(session)
  res.json({ received: true })
})
